import { useParams } from "wouter";
import { useApk, useDownloadApk } from "@/hooks/use-apks";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Download, Share2, Info, ShieldCheck, Check, Copy, Twitter, Facebook } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ApkDetails() {
  const { id } = useParams();
  const { data: apk, isLoading } = useApk(Number(id));
  const downloadMutation = useDownloadApk();
  const { toast } = useToast();

  const handleDownload = () => {
    if (!apk) return;
    downloadMutation.mutate(apk.id);
    window.open(apk.fileUrl, '_blank');
  };

  const shareUrl = window.location.href;
  const shareText = apk ? `Check out ${apk.title} (v${apk.version}) on MONXTER MODS!` : "";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Link Copied!",
      description: "App link has been copied to your clipboard.",
    });
  };

  const shareOnWhatsApp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + shareUrl)}`, '_blank');
  };

  const shareOnTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!apk) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navigation />
        <div className="flex-1 flex flex-col items-center justify-center">
          <h1 className="text-2xl font-bold">App not found</h1>
          <p className="text-muted-foreground mt-2">The requested APK does not exist.</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navigation />
      
      {/* Header Background */}
      <div className="h-[300px] bg-secondary/30 w-full absolute top-0 left-0 -z-10" />

      <main className="flex-1 pt-32 pb-20 container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Info Column */}
          <div className="lg:col-span-2">
            <div className="flex flex-col md:flex-row gap-8 items-start mb-10">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-white dark:bg-slate-800 shadow-2xl p-1 shrink-0"
              >
                <img 
                  src={apk.iconUrl || "https://via.placeholder.com/150"} 
                  alt={apk.title} 
                  className="w-full h-full object-cover rounded-2xl"
                />
              </motion.div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                    {apk.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">
                    <ShieldCheck className="w-3 h-3" /> Safe to Download
                  </span>
                </div>
                
                <h1 className="font-display font-extrabold text-3xl md:text-5xl mb-2 text-foreground">
                  {apk.title}
                </h1>
                
                <div className="flex flex-wrap gap-4 text-muted-foreground text-sm font-medium mb-6">
                  <span>Version {apk.version}</span>
                  <span className="w-1 h-1 rounded-full bg-border self-center" />
                  <span>Updated {new Date(apk.updatedAt).toLocaleDateString()}</span>
                  <span className="w-1 h-1 rounded-full bg-border self-center" />
                  <span>{apk.downloadCount.toLocaleString()} Downloads</span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button 
                    size="lg" 
                    onClick={handleDownload}
                    className="rounded-xl px-8 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all text-base font-bold"
                    data-testid="button-download"
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Download APK
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="lg" className="rounded-xl" data-testid="button-share">
                        <Share2 className="w-5 h-5 mr-2" />
                        Share
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl p-2">
                      <DropdownMenuItem onClick={shareOnWhatsApp} className="rounded-lg gap-2 cursor-pointer">
                        <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                        WhatsApp
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={shareOnTwitter} className="rounded-lg gap-2 cursor-pointer">
                        <Twitter className="w-4 h-4 text-[#1DA1F2]" />
                        Twitter
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={shareOnFacebook} className="rounded-lg gap-2 cursor-pointer">
                        <Facebook className="w-4 h-4 text-[#1877F2]" />
                        Facebook
                      </DropdownMenuItem>
                      <div className="h-px bg-border my-1" />
                      <DropdownMenuItem onClick={copyToClipboard} className="rounded-lg gap-2 cursor-pointer">
                        <Copy className="w-4 h-4" />
                        Copy Link
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            {/* Description */}
            <section className="bg-card border border-border/50 rounded-3xl p-8 shadow-sm mb-8">
              <h2 className="font-display font-bold text-2xl mb-6 flex items-center gap-2">
                <Info className="w-6 h-6 text-primary" />
                About this app
              </h2>
              <div className="prose prose-slate dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                <p className="whitespace-pre-wrap">{apk.description}</p>
              </div>
            </section>

            {/* Screenshots Placeholder */}
            <section>
              <h2 className="font-display font-bold text-2xl mb-6">Screenshots</h2>
              <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-hide">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="min-w-[200px] h-[350px] bg-secondary rounded-2xl border border-border/50 flex items-center justify-center text-muted-foreground/30">
                    Screenshot {i}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm sticky top-24">
              <h3 className="font-display font-bold text-lg mb-6">App Info</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Version</span>
                  <span className="font-medium">{apk.version}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Size</span>
                  <span className="font-medium">45 MB</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <span className="font-medium text-primary">{apk.category}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-sm text-muted-foreground">Requires</span>
                  <span className="font-medium">Android 5.0+</span>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border/50">
                <h4 className="font-bold text-sm mb-4">Mod Features</h4>
                <ul className="space-y-3">
                  {["Unlimited Money", "No Ads", "Premium Unlocked"].map((mod, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      {mod}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
