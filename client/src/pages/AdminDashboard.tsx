import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useApks, useDeleteApk } from "@/hooks/use-apks";
import { Navigation } from "@/components/Navigation";
import { AdminApkModal } from "@/components/AdminApkModal";
import { type Apk } from "@shared/schema";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  Plus, Edit, Trash2, Search, Download, Calendar 
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, 
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { data: apks, isLoading: apksLoading } = useApks();
  const deleteMutation = useDeleteApk();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApk, setEditingApk] = useState<Apk | null>(null);

  if (authLoading || apksLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Auth guard is handled by redirect in App.tsx or useAuth implementation, 
  // but strictly we should check here too
  if (!user) return null;

  const filteredApks = apks?.filter(apk => 
    apk.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = (apk: Apk) => {
    setEditingApk(apk);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingApk(null);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navigation />
      
      <main className="flex-1 container mx-auto px-4 pt-32 pb-20">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="font-display font-bold text-3xl">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage your applications and uploads</p>
          </div>
          
          <Button 
            onClick={handleCreate}
            className="rounded-full px-6 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30"
          >
            <Plus className="w-5 h-5 mr-2" />
            Upload New APK
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="p-4 border-b border-border bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input 
                placeholder="Search APKs..." 
                className="pl-9 bg-white dark:bg-slate-800"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="text-sm text-muted-foreground ml-auto">
              Total: {filteredApks?.length || 0} apps
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[80px]">Icon</TableHead>
                <TableHead>App Name</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stats</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApks && filteredApks.length > 0 ? (
                filteredApks.map((apk) => (
                  <TableRow key={apk.id}>
                    <TableCell>
                      <img 
                        src={apk.iconUrl || "https://via.placeholder.com/40"} 
                        alt="" 
                        className="w-10 h-10 rounded-lg object-cover bg-secondary"
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      {apk.title}
                    </TableCell>
                    <TableCell>{apk.version}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full bg-secondary text-xs font-medium">
                        {apk.category}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Download className="w-3 h-3" /> {apk.downloadCount}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {new Date(apk.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handleEdit(apk)}
                          className="h-8 w-8 hover:bg-secondary rounded-full"
                        >
                          <Edit className="w-4 h-4 text-muted-foreground hover:text-primary" />
                        </Button>
                        
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8 hover:bg-destructive/10 rounded-full"
                            >
                              <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete 
                                <strong> {apk.title}</strong> from the store.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => handleDelete(apk.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    No APKs found. Upload one to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </main>

      <AdminApkModal 
        open={isModalOpen} 
        onOpenChange={setIsModalOpen}
        apk={editingApk}
      />
    </div>
  );
}
