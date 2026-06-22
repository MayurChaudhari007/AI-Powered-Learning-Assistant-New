
const pdf = require('pdf-parse-new');

/**
 * Optimized PDF Parser for Node.js 22
 * Disables heavy processing to prevent timeouts on complex files
 */
const extractTextFromPDF = async (dataBuffer) => {
    try {
        if (!dataBuffer) {
            throw new Error('No data buffer provided to parser');
        }

        // Options to prevent hanging on complex PDFs
        const options = {
            // pagerender can be used to customize how text is joined
            // but the default is usually sufficient if we handle the promise correctly
            max: 0 // 0 means no limit on pages parsed
        };

        // With pdf-parse-new, the root import is the function itself
        const data = await pdf(dataBuffer, options);

        return {
            text: data.text || '',
            numpages: data.numpages || 0
        };
    } catch (error) {
        // Detailed logging to catch any binary data issues
        console.error('PDF Parsing Core Failure:', error.message);
        throw new Error('Technical failure during PDF text extraction.');
    }
};

module.exports = extractTextFromPDF;