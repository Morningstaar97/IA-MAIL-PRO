import React from 'react';
import { Shield, Sparkles, Send, Copy, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { transformEmail, Tone } from './services/geminiService';
import { cn } from './lib/utils';

export default function App() {
  const [draft, setDraft] = React.useState('');
  const [result, setResult] = React.useState('');
  const [tone, setTone] = React.useState<Tone>('professional');
  const [isLoading, setIsLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleTransform = async () => {
    if (!draft.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const output = await transformEmail(draft, tone);
      setResult(output);
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    
    // Create an HTML version that preserves the "Professional" look when pasted into Outlook/Gmail
    const htmlSnippet = `
      <div style="font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1e293b; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">
        ${result.replace(/\n/g, '<br>')}
      </div>
    `;

    const blobText = new Blob([result], { type: 'text/plain' });
    const blobHtml = new Blob([htmlSnippet], { type: 'text/html' });

    try {
      const data = [new ClipboardItem({
        'text/plain': blobText,
        'text/html': blobHtml
      })];
      navigator.clipboard.write(data).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } catch (err) {
      // Fallback for browsers that don't support ClipboardItem properly in this context
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between shadow-sm z-10 sticky top-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-700 rounded flex items-center justify-center">
            <Shield className="text-white w-5 h-5" />
          </div>
          <h1 className="text-lg md:text-xl font-semibold tracking-tight text-slate-800">
            Insur<span className="text-blue-700">Draft</span> 
            <span className="hidden xs:inline-block text-[10px] font-normal bg-slate-100 text-slate-500 px-2 py-0.5 rounded ml-2 uppercase tracking-wider">Pro Edition</span>
          </h1>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-500 text-xs font-bold uppercase">
            MB
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Sidebar - Collapsible or top section on mobile */}
        <aside className="w-full md:w-64 lg:w-72 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 flex flex-row md:flex-col gap-4 md:gap-6 overflow-x-auto md:overflow-y-auto shrink-0">
          <section className="min-w-[200px] md:min-w-0 flex-1 md:flex-none">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 md:mb-3">Ton du Message</h2>
            <div className="relative">
              <select 
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                className="w-full p-2.5 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all appearance-none pr-8"
              >
                <option value="professional">Standard (Pro & Concis)</option>
                <option value="empathetic">Empathique (Amical)</option>
                <option value="urgent">Urgent (Direct)</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                <Shield className="w-3 h-3" />
              </div>
            </div>
          </section>

          <section className="min-w-[200px] md:min-w-0 flex-1 md:flex-none">
            <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 md:mb-3">Secteur</h2>
            <div className="p-3 bg-slate-50 rounded border border-slate-100">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-3 h-3 text-slate-400" />
                <p className="text-xs font-bold text-slate-700">Assurance Auto</p>
              </div>
              <p className="text-[10px] text-slate-500 leading-tight hidden xs:block">Spécialisé automobiles.</p>
            </div>
          </section>
        </aside>

        {/* Workspace */}
        <section className="flex-1 flex flex-col p-4 md:p-6 gap-4 md:gap-6 bg-slate-50 overflow-y-auto">
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6 flex-1 min-h-0">
            {/* Input */}
            <div className="flex-1 flex flex-col gap-2 min-h-0">
              <div className="flex justify-between items-end mb-1">
                <label className="text-sm font-semibold text-slate-700" htmlFor="draft">Brouillon initial</label>
                <span className="text-[11px] text-slate-400 font-mono">{draft.length} caractères</span>
              </div>
              <textarea
                id="draft"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ex: Salut Jean, ton contrat est fini demain. Faut payer 100€ pour continuer sinon t'as plus d'assurance voiture."
                className="flex-1 min-h-[200px] lg:min-h-0 w-full p-4 md:p-5 rounded-xl border border-slate-200 shadow-inner resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white text-sm leading-relaxed"
              />
              <button
                onClick={handleTransform}
                disabled={isLoading || !draft.trim()}
                className={cn(
                  "mt-2 w-full py-3.5 rounded-xl font-bold uppercase tracking-wide text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]",
                  isLoading || !draft.trim()
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    : "bg-blue-700 text-white hover:bg-blue-800"
                )}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    En cours...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Générer Version Pro
                  </>
                )}
              </button>
            </div>

            {/* Divider */}
            <div className="flex lg:flex-col justify-center items-center py-1 lg:py-0">
               <div className="hidden lg:flex w-10 h-10 bg-slate-200 rounded-full items-center justify-center text-slate-400 shrink-0">
                  <Sparkles className="w-5 h-5" />
               </div>
               <div className="lg:hidden h-px w-full bg-slate-200"></div>
            </div>

            {/* Output */}
            <div className="flex-1 flex flex-col gap-2 min-h-0">
              <div className="flex justify-between items-end mb-1">
                <label className={cn("text-sm font-semibold", result ? "text-blue-800" : "text-slate-500")}>
                  Version Professionnelle
                </label>
                {result && (
                  <button
                    onClick={copyToClipboard}
                    className="text-[11px] text-blue-600 font-medium px-2.5 py-1 bg-blue-100 rounded hover:bg-blue-200 transition-colors flex items-center gap-1"
                  >
                    {copied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? "Copié !" : "Copier"}
                  </button>
                )}
              </div>
              <div className={cn(
                "flex-1 min-h-[200px] lg:min-h-0 w-full p-5 md:p-6 rounded-xl border-2 bg-white shadow-lg text-sm leading-relaxed overflow-y-auto whitespace-pre-wrap transition-all",
                result ? "border-blue-200" : "border-slate-100 border-dashed"
              )}>
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full flex flex-col items-center justify-center text-slate-400 gap-3"
                    >
                      <RefreshCw className="w-10 h-10 animate-spin text-blue-200" />
                      <p className="text-xs font-medium">Rédaction...</p>
                    </motion.div>
                  ) : result ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {result}
                    </motion.div>
                  ) : error ? (
                    <div className="h-full flex flex-col items-center justify-center text-red-500 text-center gap-2">
                       <AlertCircle className="w-8 h-8" />
                       <p className="font-medium text-xs font-mono">{error}</p>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-3">
                      <Send className="w-12 h-12 opacity-10" />
                      <p className="text-xs font-medium text-slate-400">Prêt</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Footer Bar (Stats) */}
          <div className="h-auto md:h-14 bg-white rounded-xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center p-3 md:px-6 gap-3 md:gap-6 shadow-sm overflow-hidden shrink-0">
             <div className="flex items-center gap-4 w-full md:w-auto">
               <div className="flex items-center gap-2 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-[10px] md:text-[11px] font-bold text-slate-600 uppercase tracking-tighter">Engagement : Optimisé</span>
               </div>
               <div className="flex items-center gap-2 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-[10px] md:text-[11px] font-bold text-slate-600 uppercase tracking-tighter">Conformité OK</span>
               </div>
             </div>
             <div className="ml-auto flex gap-2 w-full md:w-auto justify-end">
                <button className="px-3 py-1.5 bg-slate-800 text-white text-[9px] md:text-[10px] font-bold rounded uppercase tracking-wide hover:bg-slate-900 transition-colors">
                  Exporter
                </button>
                <button className="px-3 py-1.5 bg-blue-700 text-white text-[9px] md:text-[10px] font-bold rounded uppercase tracking-wide hover:bg-blue-800 transition-colors">
                  Envoyer
                </button>
             </div>
          </div>
        </section>
      </main>
    </div>
  );
}
