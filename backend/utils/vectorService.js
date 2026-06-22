// const fs = require("fs/promises");
// const PdfParse = require("pdf-parse-new");
// const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");
// const { HuggingFaceTransformersEmbeddings } = require("@langchain/community/embeddings/huggingface_transformers");
// const { Chroma } = require("@langchain/community/vectorstores/chroma");

// // Initialize the embedding model once
// const embeddings = new HuggingFaceTransformersEmbeddings({
//     modelName: "Xenova/all-MiniLM-L6-v2",
// });

// /**
//  * Extracts text, chunks it, tags it with IDs, and saves to ChromaDB.
//  * @param {Buffer} fileBuffer - The raw PDF buffer from Multer
//  * @param {String} documentId - The MongoDB Document ID
//  * @param {String} userId - The MongoDB User ID
//  */
// const processAndStoreDocument = async (fileBuffer, documentId, userId) => {
//     try {
//         console.log(`[VectorService] 1. Extracting text for Doc: ${documentId}...`);
        
//         // 1. Extract Text using your modern parser
//         const parser = new PdfParse.SmartPDFParser();
//         const pdfData = await parser.parse(fileBuffer);
//         const rawText = pdfData.text;

//         console.log(`[VectorService] 2. Chunking ${rawText.length} characters...`);
        
//         // 2. Smart Chunking
//         const textSplitter = new RecursiveCharacterTextSplitter({
//             chunkSize: 1000,
//             chunkOverlap: 150,
//         });
//         const splitDocs = await textSplitter.createDocuments([rawText]);

//         // 3. INJECT METADATA (The crucial step for Production RAG)
//         const taggedDocs = splitDocs.map(doc => {
//             // THE FIX: We completely rebuild the document to strip out LangChain's 
//             // nested 'loc' objects that cause ChromaDB to silently crash.
//             return {
//                 pageContent: doc.pageContent,
//                 metadata: {
//                     documentId: documentId.toString(),
//                     userId: userId.toString()
//                 }
//             };
//         });

//         console.log(`[VectorService] 3. Saving ${taggedDocs.length} chunks to ChromaDB...`);

//         // 4. Save to the Global Knowledge Base
//         await Chroma.fromDocuments(taggedDocs, embeddings, {
//             collectionName: "global_knowledge_base",
//             url: "http://127.0.0.1:8000",
//         });

//         console.log(`[VectorService] ✅ Successfully embedded Doc: ${documentId}`);
//         return rawText; // Return the raw text just in case you still want to save it to Mongo

//     } catch (error) {
//         console.error("[VectorService] Error embedding document:", error);
//         throw new Error("Failed to process document into vector database.");
//     }
// };

// // --- ADD THIS TO THE BOTTOM OF vectorService.js ---

// /**
//  * Searches ChromaDB for chunks relevant to the user's question.
//  * Uses Metadata Filtering to strictly isolate the search to ONE document.
//  */
// const retrieveRelevantContext = async (query, documentId) => {
//     try {
//         console.log(`[VectorService] Searching ChromaDB for Doc: ${documentId}...`);
//         console.log(`[VectorService] Query: "${query}"`);
        
//         const vectorStore = await Chroma.fromExistingCollection(embeddings, {
//             collectionName: "production_knowledge_base",
//             url: "http://127.0.0.1:8000",
//         });

//         // THE BULLETPROOF METADATA FILTER
//         // Using similaritySearch directly guarantees the filter is applied correctly
//         const relevantDocs = await vectorStore.similaritySearch(
//             query,
//             4, // Fetch the top 4 chunks
//             { documentId: documentId.toString() } // The strict Metadata Filter
//         );
        
//         console.log(`[VectorService] Found ${relevantDocs.length} highly relevant chunks.`);
        
//         // Combine the chunks into a clean, readable string for Gemini
//         return relevantDocs.map((doc) => doc.pageContent).join("\n\n---\n\n");
//     } catch (error) {
//         console.error("[VectorService] Retrieval Error:", error);
//         return ""; // Fallback
//     }
// };

// const deleteVectorsForDocument = async (documentId) => {
//     try {
//         console.log(`[VectorService] 🗑️ Deleting vectors for Doc: ${documentId}...`);
        
//         const vectorStore = await Chroma.fromExistingCollection(embeddings, {
//             collectionName: "production_knowledge_base",
//             url: "http://127.0.0.1:8000",
//         });

//         // Delete all chunks that have this specific Document ID attached
//         await vectorStore.delete({
//             filter: { documentId: documentId.toString() }
//         });
        
//         console.log(`[VectorService] ✅ Vectors successfully purged.`);
//     } catch (error) {
//         console.error("[VectorService] Delete Error:", error);
//     }
// };

// // EXPORT ALL THREE FUNCTIONS
// module.exports = { 
//     processAndStoreDocument, 
//     retrieveRelevantContext, 
//     deleteVectorsForDocument 
// };






const fs = require("fs/promises");
const PdfParse = require("pdf-parse-new");
const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");
const { HuggingFaceTransformersEmbeddings } = require("@langchain/community/embeddings/huggingface_transformers");
const { Chroma } = require("@langchain/community/vectorstores/chroma");
// NEW: Import the official LangChain Document constructor
const { Document } = require("@langchain/core/documents"); 

// Initialize the embedding model once
const embeddings = new HuggingFaceTransformersEmbeddings({
    modelName: "Xenova/all-MiniLM-L6-v2",
});

const processAndStoreDocument = async (fileBuffer, documentId, userId) => {
    try {
        console.log(`[VectorService] 1. Extracting text for Doc: ${documentId}...`);
        
        const parser = new PdfParse.SmartPDFParser();
        const pdfData = await parser.parse(fileBuffer);
        const rawText = pdfData.text;

        console.log(`[VectorService] 2. Chunking ${rawText.length} characters...`);
        
        const textSplitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 150,
        });
        const splitDocs = await textSplitter.createDocuments([rawText]);

        const taggedDocs = splitDocs.map(doc => {
            return new Document({
                pageContent: doc.pageContent,
                metadata: {
                    documentId: documentId.toString(),
                    userId: userId.toString()
                }
            });
        });

        console.log(`[VectorService] 3. Saving ${taggedDocs.length} chunks to ChromaDB...`);

        // 4. Save to the Production Knowledge Base
        await Chroma.fromDocuments(taggedDocs, embeddings, {
            collectionName: "production_knowledge_base", // <--- MATCHES SEARCH NOW
            url: "http://127.0.0.1:8000",
        });

        console.log(`[VectorService] ✅ Successfully embedded Doc: ${documentId}`);
        return rawText; 

    } catch (error) {
        console.error("[VectorService] Error embedding document:", error);
        throw new Error("Failed to process document into vector database.");
    }
};


const retrieveRelevantContext = async (query, documentId) => {
    try {
        console.log(`[VectorService] Searching ChromaDB for Doc: ${documentId}...`);
        console.log(`[VectorService] Query: "${query}"`);
        
        const vectorStore = await Chroma.fromExistingCollection(embeddings, {
            collectionName: "production_knowledge_base", // <--- MATCHES UPLOAD NOW
            url: "http://127.0.0.1:8000",
        });

        // THE BULLETPROOF METADATA FILTER
        const relevantDocs = await vectorStore.similaritySearch(
            query,
            4, // Fetch the top 4 chunks
            { documentId: documentId.toString() } 
        );
        
        console.log(`[VectorService] Found ${relevantDocs.length} highly relevant chunks.`);
        
        // Combine the chunks into a clean string for Gemini
        return relevantDocs.map((doc) => doc.pageContent).join("\n\n---\n\n");
    } catch (error) {
        console.error("[VectorService] Retrieval Error:", error);
        return ""; 
    }
};


const deleteVectorsForDocument = async (documentId) => {
    try {
        console.log(`[VectorService] 🗑️ Deleting vectors for Doc: ${documentId}...`);
        
        const vectorStore = await Chroma.fromExistingCollection(embeddings, {
            collectionName: "production_knowledge_base", // <--- MATCHES BOTH
            url: "http://127.0.0.1:8000",
        });

        await vectorStore.delete({
            filter: { documentId: documentId.toString() }
        });
        
        console.log(`[VectorService] ✅ Vectors successfully purged.`);
    } catch (error) {
        console.error("[VectorService] Delete Error:", error);
    }
};

module.exports = { 
    processAndStoreDocument, 
    retrieveRelevantContext, 
    deleteVectorsForDocument 
};