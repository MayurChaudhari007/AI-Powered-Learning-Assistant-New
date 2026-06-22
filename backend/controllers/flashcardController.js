const Flashcard = require("../models/Flashcard");
const Document = require("../models/Document");
const { generateContent } = require("../utils/geminiService");
const logActivity = require("../utils/activityLogger");

// NEW: Import the Vector Service for targeted RAG searches
const { retrieveRelevantContext } = require("../utils/vectorService");

// Helper to clean AI JSON responses
const cleanAIJson = (text) => {
  if (!text) return "";
  return text.replace(/```json|```/g, "").trim();
};

/**
 * @desc    Generate a new set of Flashcards (Topic-Targeted via RAG)
 * @route   POST /api/flashcards/generate
 */
exports.generateFlashcards = async (req, res, next) => {
  try {
    // NEW: Accept 'topic' and 'numberOfCards' from the frontend.
    const { documentId, title, topic, numberOfCards = 10 } = req.body;

    // 1. Validate Document
    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    // 2. Determine the Search Query
    const searchQuery = topic && topic.trim() !== "" 
        ? `Definitions, facts, and key details about ${topic}` 
        : "Main definitions, key terms, and summaries";

    // 3. Search ChromaDB for Highly Relevant Chunks
    console.log(`[FlashcardController] Searching vector DB for: "${searchQuery}"`);
    const relevantContext = await retrieveRelevantContext(searchQuery, documentId);

    // Error Handling: If the DB is empty or the topic isn't found
    if (!relevantContext || relevantContext.trim() === "") {
        return res.status(400).json({ 
            message: "Could not find enough information on that specific topic in this document. Try a different topic." 
        });
    }

    // 4. Prepare strict AI Prompt
    const prompt = `
            Context: ${relevantContext}
            
            Instruction: You are an expert tutor. Generate exactly ${numberOfCards} high-quality study flashcards focusing on "${topic || "the main concepts"}", based ONLY on the provided context. Make the questions concise and the answers clear. If the context lacks enough info for ${numberOfCards} cards, generate as many good ones as possible.
            
            Format: Return ONLY a valid JSON array of objects with "question" and "answer" keys.
            Example format: [{"question": "What is X?", "answer": "X is Y."}]
            
            CRITICAL: Do not include markdown formatting like \`\`\`json. Return just the raw, valid JSON array.
        `;

    // 5. Call AI Service
    const responseText = await generateContent(prompt);

    // 6. Robust JSON Parsing
    let flashcardsData;
    try {
      flashcardsData = JSON.parse(cleanAIJson(responseText));
      
      if (!Array.isArray(flashcardsData) || flashcardsData.length === 0) {
          throw new Error("AI returned an empty or invalid array format.");
      }
    } catch (e) {
      console.error("JSON Parse Error in Flashcard Gen:", e);
      return res.status(500).json({ 
          message: "AI returned invalid formatting or could not generate cards for this topic. Please try again." 
      });
    }

    // 7. Save as a New Flashcard Set
    const setTopic = topic && topic.trim() !== "" ? topic : "General Notes";
    const finalTitle = title || `${setTopic} Flashcards - ${new Date().toLocaleDateString()}`;

    const newSet = await Flashcard.create({
      user: req.user.id,
      document: documentId,
      title: finalTitle,
      cards: flashcardsData,
    });

    // 8. Log the Activity
    await logActivity(
      req.user.id,
      "flashcard",
      "Generated Flashcards for",
      document.title,
      documentId,
    );
    
    res.status(201).json(newSet);
  } catch (err) {
    console.error("Flashcard Generation Error:", err);
    next(err);
  }
};

/**
 * @desc    Get all Flashcard Sets for a specific document
 * @route   GET /api/flashcards/document/:documentId
 */
exports.getFlashcardSets = async (req, res, next) => {
  try {
    const sets = await Flashcard.find({
      document: req.params.documentId,
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(sets);
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a specific Flashcard Set
 * @route   DELETE /api/flashcards/:id
 */
exports.deleteFlashcardSet = async (req, res, next) => {
  try {
    const set = await Flashcard.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id, // Ensure user owns the set
    });

    if (!set) {
      return res
        .status(404)
        .json({ message: "Flashcard set not found or unauthorized" });
    }
    
    const displayTitle = set.document?.title || set.title || "Flashcard Set";

    await logActivity(
      req.user.id,
      "flashcard",
      "Deleted Flashcards for",
      displayTitle,
    );
    res.json({ message: "Flashcard set deleted successfully" });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all user flashcards for Global Library
 * @route   GET /api/flashcards/all
 */
exports.getAllUserFlashcards = async (req, res, next) => {
  try {
    const allSets = await Flashcard.find({ user: req.user.id })
      .populate("document", "title")
      .sort({ createdAt: -1 });

    res.json(allSets);
  } catch (err) {
    console.error("Global Flashcard Fetch Error:", err);
    res.status(500).json({
      message: "Server Error fetching library",
      error: err.message,
    });
  }
};