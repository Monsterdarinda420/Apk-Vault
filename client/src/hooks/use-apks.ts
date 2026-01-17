import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateApkRequest, type UpdateApkRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useApks(params?: { search?: string; category?: string; sortBy?: 'downloads' | 'latest' }) {
  // Serialize params to string for stable query key
  const paramsKey = JSON.stringify(params);
  
  return useQuery({
    queryKey: [api.apks.list.path, paramsKey],
    queryFn: async () => {
      // Build URL with query params
      const url = new URL(api.apks.list.path, window.location.origin);
      if (params?.search) url.searchParams.append('search', params.search);
      if (params?.category) url.searchParams.append('category', params.category);
      if (params?.sortBy) url.searchParams.append('sortBy', params.sortBy);

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error('Failed to fetch APKs');
      return api.apks.list.responses[200].parse(await res.json());
    },
  });
}

export function useApk(id: number) {
  return useQuery({
    queryKey: [api.apks.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.apks.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('Failed to fetch APK details');
      return api.apks.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateApk() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: CreateApkRequest) => {
      const res = await fetch(api.apks.create.path, {
        method: api.apks.create.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 401) throw new Error('Unauthorized');
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || 'Validation failed');
        }
        throw new Error('Failed to create APK');
      }
      return api.apks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apks.list.path] });
      toast({ title: "Success", description: "APK uploaded successfully!" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to upload APK",
        variant: "destructive"
      });
    }
  });
}

export function useUpdateApk() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateApkRequest) => {
      const url = buildUrl(api.apks.update.path, { id });
      const res = await fetch(url, {
        method: api.apks.update.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 404) throw new Error('APK not found');
        throw new Error('Failed to update APK');
      }
      return api.apks.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.apks.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.apks.get.path, variables.id] });
      toast({ title: "Success", description: "APK updated successfully!" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error instanceof Error ? error.message : "Failed to update APK",
        variant: "destructive"
      });
    }
  });
}

export function useDeleteApk() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.apks.delete.path, { id });
      const res = await fetch(url, { 
        method: api.apks.delete.method, 
        credentials: "include" 
      });
      if (!res.ok) throw new Error('Failed to delete APK');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.apks.list.path] });
      toast({ title: "Deleted", description: "APK has been removed." });
    },
  });
}

export function useDownloadApk() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.apks.download.path, { id });
      const res = await fetch(url, { 
        method: api.apks.download.method,
      });
      if (!res.ok) throw new Error('Failed to record download');
      return res.json();
    },
    onError: () => {
      // Don't block the user if analytics fail, just log it
      console.error("Failed to track download");
    }
  });
}
