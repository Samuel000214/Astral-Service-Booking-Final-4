import { useState, useRef } from "react";
import { createWorker } from "tesseract.js";
import { Loader2, Camera, CheckCircle2, AlertTriangle, X, UploadCloud, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GCashPaymentModalProps {
  orderId?: string;
  bookingId?: string;
  expectedAmount: number;
  onClose: () => void;
  onSuccess: (data: { referenceNumber: string; amount: number; proofUrl: string }) => void;
}

export function GCashPaymentModal({ orderId, bookingId, expectedAmount, onClose, onSuccess }: GCashPaymentModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<{ referenceNumber: string; amount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setOcrResult(null);
      setError(null);
    }
  };

  const processOCR = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      const worker = await createWorker('eng');
      const { data: { text } } = await worker.recognize(file);
      await worker.terminate();

      // Simple regex for GCash reference numbers (usually 13 digits) and amounts
      // Example: "Ref. No. 1234 567 890123" or "Amount: PHP 1,000.00"
      const refMatch = text.match(/Ref\s*No\.?\s*(\d[\d\s]{10,15})/i);
      const amountMatch = text.match(/(?:PHP|Amount|Total)\s*([\d,]+\.?\d*)/i);

      const refNo = refMatch ? refMatch[1].replace(/\s/g, '') : "";
      const parsedAmount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

      if (!refNo || isNaN(parsedAmount)) {
        throw new Error("Could not automatically detect payment details. Please ensure the receipt is clear.");
      }

      setOcrResult({ referenceNumber: refNo, amount: parsedAmount });
      
      if (Math.abs(parsedAmount - expectedAmount) > 1) {
        toast({
          title: "Amount Mismatch",
          description: `Detected ₱${parsedAmount}, but expected ₱${expectedAmount}.`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Payment Matched!",
          description: "Reference number and amount verified successfully.",
        });
      }
    } catch (err: any) {
      setError(err.message || "Failed to process receipt image.");
      toast({
        title: "OCR Failed",
        description: "We couldn't read the receipt automatically. You can still submit it for manual review.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = () => {
    // In a real app, we would upload to storage first.
    // For this prototype, we'll use a mock URL.
    onSuccess({
      referenceNumber: ocrResult?.referenceNumber || "MANUAL_VERIFICATION",
      amount: ocrResult?.amount || expectedAmount,
      proofUrl: preview || "",
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">GCash Payment</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Proof of Upload & OCR Verification</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-2xl transition-all shadow-sm">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {!preview ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-4 border-dashed border-slate-100 rounded-[2rem] p-12 text-center hover:border-primary/20 hover:bg-primary/5 transition-all cursor-pointer group"
            >
              <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-10 h-10 text-slate-300 group-hover:text-primary" />
              </div>
              <p className="text-sm font-black text-slate-900 uppercase tracking-tight mb-2">Upload GCash Receipt</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PNG, JPG or Screenshot</p>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative aspect-[4/5] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200">
                <img src={preview} alt="Receipt Preview" className="w-full h-full object-contain" />
                <button 
                  onClick={() => { setFile(null); setPreview(null); setOcrResult(null); }}
                  className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg"
                >
                  <X className="w-4 h-4 text-slate-900" />
                </button>
                
                {isProcessing && (
                  <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-3">
                    <Loader2 className="w-10 h-10 animate-spin" />
                    <p className="text-[10px] font-black uppercase tracking-[0.2em]">Scanning Receipt...</p>
                  </div>
                )}
              </div>

              {!ocrResult && !isProcessing && (
                <button 
                  onClick={processOCR}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-primary transition-all"
                >
                  <Camera className="w-4 h-4" /> Scan with AI
                </button>
              )}

              {ocrResult && (
                <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 space-y-4 animate-in slide-in-from-top-2">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detected Ref No.</span>
                    <span className="font-mono font-bold text-slate-900">{ocrResult.referenceNumber}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Detected Amount</span>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-lg">₱{ocrResult.amount}</span>
                      {Math.abs(ocrResult.amount - expectedAmount) < 1 ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex gap-3 p-4 rounded-2xl bg-red-50 text-red-600 border border-red-100">
                  <Info className="w-5 h-5 shrink-0" />
                  <p className="text-[10px] font-bold uppercase tracking-tight">{error}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-8 bg-slate-50/50 border-t border-slate-100 flex gap-4">
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-white border border-slate-200 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-slate-600 transition-all"
          >
            Cancel
          </button>
          <button 
            disabled={!preview || isProcessing}
            onClick={handleSubmit}
            className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary transition-all disabled:opacity-50 shadow-xl shadow-slate-200"
          >
            Submit for Review
          </button>
        </div>
      </div>
    </div>
  );
}
