import { PenTool } from 'lucide-react';

export function BrandHeader() {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 z-50 bg-white/80 backdrop-blur-md border border-white/20 shadow-lg border-b border-gray-100 flex items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center brand-gradient shadow-md">
                    <PenTool size={18} />
                </div>
                <div className="flex flex-col">
                    <h1 className="font-bold text-lg tracking-tight text-gray-900 leading-none">KACO</h1>
                    <span className="text-[10px] uppercase tracking-widest text-emerald-600 font-medium">Born for Excellence</span>
                </div>
            </div>

            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-500">
                <span className="hover:text-emerald-600 cursor-pointer transition-colors">KACOGREEN</span>
                <span className="hover:text-emerald-600 cursor-pointer transition-colors">书写工具</span>
                <span className="hover:text-emerald-600 cursor-pointer transition-colors">企业定制</span>
            </div>

            <div className="w-8 md:w-auto">
                {/* Placeholder for menu or user profile */}
            </div>
        </header>
    );
}
