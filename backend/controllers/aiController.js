
const {
  generateContent,
  generateChatResponse,
} = require("../utils/geminiService");
const Document = require("../models/Document");
const Message = require("../models/Message");
const Concept = require("../models/Concept");
const logActivity = require("../utils/activityLogger");

const { retrieveRelevantContext } = require("../utils/vectorService");

// Helper to clean AI JSON responses
const cleanAIJson = (text) => {
  if (!text) return "";
  return text.replace(/```json|```/g, "").trim();
};


exports.chatWithPDF = async (req, res, next) => {
  try {
    const { documentId, question } = req.body;
    const document = await Document.findById(documentId);

    if (!document) return res.status(404).json({ message: "Document not found" });

    const history = await Message.find({
      document: documentId,
      user: req.user.id,
    }).sort({ createdAt: -1 }).limit(5);

    const historyContext = history
      .reverse()
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
      .join("\n");

    await Message.create({
      document: documentId,
      user: req.user.id,
      role: "user",
      content: question,
    });

    const relevantContext = await retrieveRelevantContext(question, documentId);

    // Step 4: Generate the AI response using ONLY the relevant chunks
    const response = await generateChatResponse(
      relevantContext, 
      question,
      historyContext
    );

    await Message.create({
      document: documentId,
      user: req.user.id,
      role: "model",
      content: response,
    });

    res.json({ answer: response });
  } catch (err) {
    next(err);
  }
};

exports.getChatHistory = async (req, res, next) => {
  try {
    const history = await Message.find({
      document: req.params.documentId,
      user: req.user.id,
    }).sort({ createdAt: 1 });
    res.json(history);
  } catch (err) {
    next(err);
  }
};

exports.clearChatHistory = async (req, res, next) => {
  try {
    await Message.deleteMany({
      document: req.params.documentId,
      user: req.user.id,
    });
    res.json({ message: "History cleared" });
  } catch (err) {
    next(err);
  }
};

// exports.generateSummary = async (req, res, next) => {
//   try {
//     const { documentId } = req.body;
//     const document = await Document.findById(documentId);

//     if (!document) return res.status(404).json({ message: "Document not found" });

//     if (document.autoSummary && document.autoSummary.trim() !== "") {
//       return res.json({ summary: document.autoSummary });
//     }

//     const prompt = `
//             Context: ${document.extractedText.substring(0, 25000)}
//             Instruction: Provide a comprehensive summary consisting of exactly 15 to 20 detailed bullet points.
//             Format: Use only bullet points (•). No introductory text.
//         `;

//     const response = await generateContent(prompt);
//     document.autoSummary = response;
//     await document.save();

//     res.json({ summary: response });
//   } catch (err) {
//     next(err);
//   }
// };

exports.explainConcept = async (req, res, next) => {
  try {
    const { documentId, concept } = req.body;
    const document = await Document.findById(documentId);

    if (!document) return res.status(404).json({ message: "Document not found" });

    // 1. Check Cache
    const existingConcept = await Concept.findOne({
      document: documentId,
      user: req.user.id,
      term: { $regex: new RegExp(`^${concept}$`, "i") }, 
    });

    if (existingConcept) {
      return res.json({ explanation: existingConcept.explanation, isCached: true });
    }

    const relevantContext = await retrieveRelevantContext(`Explain the concept of ${concept}`, documentId);

    const prompt = `
            Context: ${relevantContext}
            Instruction: Explain the concept "${concept}" in 4 to 5 lines based strictly on the provided context. 
            Keep it simplified but technical. If the context doesn't contain the answer, say "I don't have enough information in the document to explain this."
        `;

    const response = await generateContent(prompt);

    const newConcept = await Concept.create({
      user: req.user.id,
      document: documentId,
      term: concept,
      explanation: response,
    });

    await logActivity(req.user.id, "document", "Explained Concept", concept, documentId);

    res.json(newConcept);
  } catch (err) {
    next(err);
  }
};

exports.getConceptHistory = async (req, res, next) => {
  try {
    const concepts = await Concept.find({
      document: req.params.documentId,
      user: req.user.id,
    }).sort({ createdAt: -1 });
    res.json(concepts);
  } catch (err) {
    next(err);
  }
};