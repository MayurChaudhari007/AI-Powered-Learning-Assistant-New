// import React, { useState, useEffect } from "react";
// import {
//   FaBrain,
//   FaPlus,
//   FaSpinner,
//   FaLayerGroup,
//   FaExclamationCircle,
// } from "react-icons/fa";
// import api from "../../api/axios";
// import FlashcardSetCard from "./FlashcardSetCard";
// import FlashcardViewer from "./FlashcardViewer";
// import DeleteConfirmModal from "./DeleteConfirmModal";

// const FlashcardSection = ({ documentId, docTitle }) => {
//   // --- 1. State Management ---
//   const [sets, setSets] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [generating, setGenerating] = useState(false);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [error, setError] = useState(null);

//   // View state for switching to the Study Modal
//   const [viewingSet, setViewingSet] = useState(null);

//   // Modal state for deletion
//   const [deleteModal, setDeleteModal] = useState({
//     isOpen: false,
//     setId: null,
//     setTitle: "",
//   });
//   const quizeTitle = "Flashcard " + deleteModal.setTitle + " from " + docTitle + " Document";
//   // --- 2. Data Fetching ---
//   useEffect(() => {
//     const fetchSets = async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const response = await api.get(`/flashcards/document/${documentId}`);
//         setSets(response.data);
//       } catch (err) {
//         console.error("Failed to load flashcards:", err);
//         setError("Could not load study sets. Please refresh.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     if (documentId) fetchSets();
//   }, [documentId]);

//   // --- 3. Action Handlers ---

//   const handleGenerate = async () => {
//     setGenerating(true);
//     setError(null);
//     try {
//       const response = await api.post("/flashcards/generate", {
//         documentId,
//         title: `Set #${sets.length + 1}`,
//       });
//       setSets((prev) => [response.data, ...prev]);
//     } catch (err) {
//       console.error("Generation failed:", err);
//       setError("AI generation failed. Server might be busy.");
//     } finally {
//       setGenerating(false);
//     }
//   };

//   const handleConfirmDelete = async () => {
//     setIsDeleting(true);
//     try {
//       await api.delete(`/flashcards/${deleteModal.setId}`);
//       setSets((prev) => prev.filter((s) => s._id !== deleteModal.setId));
//       setDeleteModal({ isOpen: false, setId: null, setTitle: "" });
//     } catch (err) {
//       console.error("Delete failed:", err);
//       alert("Failed to delete the set. Please try again.");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   // --- 4. Render Logic ---

//   if (viewingSet) {
//     return (
//       <div className="animate-in fade-in zoom-in-95 duration-300">
//         <FlashcardViewer set={viewingSet} onBack={() => setViewingSet(null)} />
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div className="h-64 md:h-96 flex flex-col items-center justify-center space-y-4">
//         <div className="relative">
//           <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
//           <FaBrain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500 text-[10px]" />
//         </div>
//         <p className="text-[10px] md:text-xs font-black text-gray-400 uppercase tracking-widest animate-pulse">
//           Syncing Study Sets
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="h-full flex flex-col space-y-4 md:space-y-6">
//       {/* Error Alert */}
//       {error && (
//         <div className="p-3 md:p-4 bg-red-50 border border-red-100 rounded-xl md:rounded-2xl flex items-center gap-3 text-red-600 text-[10px] md:text-xs font-bold animate-in slide-in-from-top-2">
//           <FaExclamationCircle className="shrink-0" />
//           <span className="truncate">{error}</span>
//         </div>
//       )}

//       {/* Header Section - Responsive Flex */}
//       <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between bg-white p-4 md:p-6 rounded-2xl md:rounded-4xl border border-gray-100 shadow-sm gap-4">
//         <div className="flex items-center gap-3 md:gap-4">
//           <div className="p-2.5 md:p-3 bg-emerald-50 rounded-xl md:rounded-2xl text-emerald-500 shadow-sm shrink-0">
//             <FaLayerGroup size={16} className="md:size-4.5" />
//           </div>
//           <div className="min-w-0">
//             <h3 className="text-[10px] md:text-xs font-black text-gray-900 uppercase tracking-tight leading-none">
//               Document Flashcards
//             </h3>
//             <p className="text-[8px] md:text-[10px] font-bold text-gray-400 uppercase mt-1">
//               {sets.length} {sets.length === 1 ? "Set" : "Sets"} Available
//             </p>
//           </div>
//         </div>

//         <button
//           onClick={handleGenerate}
//           disabled={generating}
//           className="flex items-center justify-center gap-2 px-6 py-3.5 md:py-3 bg-emerald-600 text-white text-[9px] md:text-[10px] font-black uppercase rounded-xl md:rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
//         >
//           {generating ? (
//             <FaSpinner className="animate-spin" />
//           ) : (
//             <FaPlus size={10} />
//           )}
//           <span>{generating ? "AI Thinking..." : "New Study Set"}</span>
//         </button>
//       </div>

//       {/* Grid Display */}
//       <div className="flex-1">
//         {sets.length === 0 ? (
//           <div className="h-64 md:h-96 flex flex-col items-center justify-center text-center p-6 md:p-8 bg-white rounded-3xl md:rounded-4xl border-2 border-dashed border-gray-100">
//             <div className="bg-emerald-50 p-6 md:p-10 rounded-full mb-4 md:mb-6 rotate-3">
//               <FaBrain className="text-3xl md:text-5xl text-emerald-500 opacity-40" />
//             </div>
//             <h3 className="text-base md:text-xl font-black text-gray-900 uppercase">
//               No Flashcards Yet
//             </h3>
//             <p className="text-[10px] md:text-xs text-gray-400 font-bold max-w-50 md:max-w-xs mt-2 uppercase tracking-tight mx-auto">
//               Ready to learn? Generate cards from this PDF.
//             </p>
//           </div>
//         ) : (
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
//             {sets.map((set) => (
//               <FlashcardSetCard
//                 key={set._id}
//                 set={set}
//                 onSelect={() => setViewingSet(set)}
//                 onDelete={() =>
//                   setDeleteModal({
//                     isOpen: true,
//                     setId: set._id,
//                     setTitle: set.title,
//                   })
//                 }
//               />
//             ))}
//           </div>
//         )}
//       </div>

//       {/* Delete Confirmation Overlay */}
//       <DeleteConfirmModal
//         isOpen={deleteModal.isOpen}
//         docTitle={quizeTitle}
//         isDeleting={isDeleting}
//         onClose={() =>
//           setDeleteModal({ isOpen: false, setId: null, setTitle: "" })
//         }
//         onConfirm={handleConfirmDelete}
//       />
//     </div>
//   );
// };

// export default FlashcardSection;










import React, { useState, useEffect } from "react";
import {
  FaBrain,
  FaPlus,
  FaSpinner,
  FaLayerGroup,
  FaExclamationCircle,
  FaTimes,
  FaSearch,
  FaRocket,
} from "react-icons/fa";
import api from "../../api/axios";
import FlashcardSetCard from "./FlashcardSetCard";
import FlashcardViewer from "./FlashcardViewer";
import DeleteConfirmModal from "./DeleteConfirmModal";

const FlashcardSection = ({ documentId, docTitle }) => {
  // --- 1. State Management ---
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View state for switching to the Study Modal
  const [viewingSet, setViewingSet] = useState(null);

  // Generation Modal State
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [topic, setTopic] = useState("");
  const [numCards, setNumCards] = useState(10);

  // Modal state for deletion
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    setId: null,
    setTitle: "",
  });
  const [isDeleting, setIsDeleting] = useState(false);
  
  const quizeTitle = "Flashcard " + deleteModal.setTitle + " from " + docTitle + " Document";

  // --- 2. Data Fetching ---
  useEffect(() => {
    const fetchSets = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get(`/flashcards/document/${documentId}`);
        setSets(response.data);
      } catch (err) {
        console.error("Failed to load flashcards:", err);
        setError("Could not load study sets. Please refresh.");
      } finally {
        setLoading(false);
      }
    };
    if (documentId) fetchSets();
  }, [documentId]);

  // --- 3. Action Handlers ---

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const response = await api.post("/flashcards/generate", {
        documentId,
        topic: topic, // Target the specific topic!
        numberOfCards: numCards,
        title: topic ? `${topic} Set` : `Set #${sets.length + 1}`,
      });
      setSets((prev) => [response.data, ...prev]);
      setIsGenModalOpen(false); // Close modal on success
      setTopic(""); // Reset input
      setNumCards(10); // Reset slider
    } catch (err) {
      console.error("Generation failed:", err);
      alert(err.response?.data?.message || "AI generation failed. Server might be busy.");
    } finally {
      setGenerating(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await api.delete(`/flashcards/${deleteModal.setId}`);
      setSets((prev) => prev.filter((s) => s._id !== deleteModal.setId));
      setDeleteModal({ isOpen: false, setId: null, setTitle: "" });
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete the set. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Calculate slider fill background
  const fillPercentage = ((numCards - 5) / (20 - 5)) * 100;

  // --- 4. Render Logic ---

  if (viewingSet) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-300">
        <FlashcardViewer set={viewingSet} onBack={() => setViewingSet(null)} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-64 md:h-96 flex flex-col items-center justify-center space-y-4">
        <div className="relative">
          <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin"></div>
          <FaBrain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500 text-[10px]" />
        </div>
        <p className="text-[10px] md:text-xs font-black text-gray-400 uppercase tracking-widest animate-pulse">
          Syncing Study Sets
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col space-y-4 md:space-y-6">
      {/* Error Alert */}
      {error && (
        <div className="p-3 md:p-4 bg-red-50 border border-red-100 rounded-xl md:rounded-2xl flex items-center gap-3 text-red-600 text-[10px] md:text-xs font-bold animate-in slide-in-from-top-2">
          <FaExclamationCircle className="shrink-0" />
          <span className="truncate">{error}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between bg-white p-4 md:p-6 rounded-2xl md:rounded-4xl border border-gray-100 shadow-sm gap-4">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="p-2.5 md:p-3 bg-emerald-50 rounded-xl md:rounded-2xl text-emerald-500 shadow-sm shrink-0">
            <FaLayerGroup size={16} className="md:size-4.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-[10px] md:text-xs font-black text-gray-900 uppercase tracking-tight leading-none">
              Document Flashcards
            </h3>
            <p className="text-[8px] md:text-[10px] font-bold text-gray-400 uppercase mt-1">
              {sets.length} {sets.length === 1 ? "Set" : "Sets"} Available
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsGenModalOpen(true)}
          className="flex items-center justify-center gap-2 px-6 py-3.5 md:py-3 bg-emerald-600 text-white text-[9px] md:text-[10px] font-black uppercase rounded-xl md:rounded-xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
        >
          <FaPlus size={10} />
          <span>New Study Set</span>
        </button>
      </div>

      {/* Grid Display */}
      <div className="flex-1">
        {sets.length === 0 ? (
          <div className="h-64 md:h-96 flex flex-col items-center justify-center text-center p-6 md:p-8 bg-white rounded-3xl md:rounded-4xl border-2 border-dashed border-gray-100">
            <div className="bg-emerald-50 p-6 md:p-10 rounded-full mb-4 md:mb-6 rotate-3">
              <FaBrain className="text-3xl md:text-5xl text-emerald-500 opacity-40" />
            </div>
            <h3 className="text-base md:text-xl font-black text-gray-900 uppercase">
              No Flashcards Yet
            </h3>
            <p className="text-[10px] md:text-xs text-gray-400 font-bold max-w-50 md:max-w-xs mt-2 uppercase tracking-tight mx-auto">
              Ready to learn? Generate cards from this PDF.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {sets.map((set) => (
              <FlashcardSetCard
                key={set._id}
                set={set}
                onSelect={() => setViewingSet(set)}
                onDelete={() =>
                  setDeleteModal({
                    isOpen: true,
                    setId: set._id,
                    setTitle: set.title,
                  })
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Integrated Generate Modal */}
      {isGenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
            onClick={() => !generating && setIsGenModalOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white rounded-4xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-gray-900 uppercase">
                  Create Flashcards
                </h3>
                <button
                  onClick={() => setIsGenModalOpen(false)}
                  disabled={generating}
                  className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="space-y-6">
                {/* Topic Input Field */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Target Topic (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-300">
                      <FaSearch size={12} />
                    </div>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g., Definitions, Formulas..."
                      disabled={generating}
                      className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 placeholder:text-gray-300 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
                    />
                  </div>
                  <p className="text-[9px] text-gray-400 font-bold uppercase italic mt-1">
                    Leave blank for general document cards.
                  </p>
                </div>

                {/* Card Count Slider */}
                <div className="space-y-4 pt-2">
                  <div className="flex justify-between items-end">
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Number of Cards
                    </label>
                    <span className="text-xl font-black text-emerald-600">
                      {numCards}
                    </span>
                  </div>

                  <div className="relative pt-2 pb-6">
                    <input
                      type="range"
                      min="5"
                      max="20"
                      step="1"
                      value={numCards}
                      onChange={(e) => setNumCards(Number(e.target.value))}
                      disabled={generating}
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition-all"
                      style={{
                        background: `linear-gradient(to right, #10b981 0%, #10b981 ${fillPercentage}%, #e5e7eb ${fillPercentage}%, #e5e7eb 100%)`,
                      }}
                    />
                    <div className="absolute w-full flex justify-between text-[10px] font-bold text-gray-400 mt-3">
                      <span>5 Cards</span>
                      <span>20 Cards</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gray-50 flex gap-4">
              <button
                onClick={() => setIsGenModalOpen(false)}
                disabled={generating}
                className="flex-1 py-4 bg-white border border-gray-200 text-gray-500 text-xs font-black uppercase rounded-2xl hover:bg-gray-100 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleGenerate}
                disabled={generating || numCards < 5 || numCards > 20}
                className="flex-1 py-4 bg-emerald-600 text-white text-xs font-black uppercase rounded-2xl hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {generating ? <FaSpinner className="animate-spin" /> : <FaRocket />}
                {generating ? "Generating..." : "Generate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Overlay */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        docTitle={quizeTitle}
        isDeleting={isDeleting}
        onClose={() =>
          setDeleteModal({ isOpen: false, setId: null, setTitle: "" })
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default FlashcardSection;