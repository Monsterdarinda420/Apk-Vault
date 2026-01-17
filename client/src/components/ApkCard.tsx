import { type Apk } from "@shared/schema";
import { Link } from "wouter";
import { Download, Star, Smartphone, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface ApkCardProps {
  apk: Apk;
  index?: number;
}

export function ApkCard({ apk, index = 0 }: ApkCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/apk/${apk.id}`} className="group block h-full">
        <div className="bg-card hover:bg-secondary/40 border border-border/50 hover:border-primary/20 rounded-2xl p-5 transition-all duration-300 h-full flex flex-col shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1">
          <div className="flex items-start gap-4 mb-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-secondary shadow-inner">
                <img 
                  src={apk.iconUrl || "https://via.placeholder.com/150"} 
                  alt={apk.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-white dark:bg-slate-800 rounded-lg shadow-md px-2 py-1 flex items-center gap-1 text-xs font-bold text-amber-500 border border-border/50">
                <Star className="w-3 h-3 fill-current" />
                <span>4.8</span>
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider mb-2">
                {apk.category}
              </span>
              <h3 className="font-display font-bold text-lg leading-tight text-foreground group-hover:text-primary transition-colors truncate">
                {apk.title}
              </h3>
              <p className="text-sm text-muted-foreground mt-1 truncate">
                v{apk.version}
              </p>
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2 mb-5 flex-1">
            {apk.description}
          </p>
          
          <div className="flex items-center justify-between pt-4 border-t border-border/40">
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1">
                <Download className="w-3.5 h-3.5" />
                {apk.downloadCount.toLocaleString()}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(apk.updatedAt).toLocaleDateString()}
              </span>
            </div>
            
            <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300">
              <Download className="w-4 h-4" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
