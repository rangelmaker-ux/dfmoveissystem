import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@/types/database";
import { toast } from "sonner";
import { useAuthStore } from "@/hooks/use-auth";
import { ADMIN_APPROVALS_QUERY_KEY } from "@/hooks/use-admin-approvals";

export type MemberStatus = "PENDENTE" | "ATIVO" | "BLOQUEADO";

export interface CreateDesignerInput {
  nome: string;
  email: string;
  password: string;
  adminPassword: string;
}

export interface ResetDesignerPasswordInput {
  id: string;
  password: string;
  adminPassword: string;
}

export interface DeleteDesignerInput {
  id: string;
  adminPassword: string;
}

export function useTeam(includeAdministrators = false) {
  const queryClient = useQueryClient();
  const administrator = useAuthStore((state) => state.user);

  const query = useQuery({
    queryKey: ["team", includeAdministrators],
    queryFn: async () => {
      let teamQuery = supabase
        .from("users")
        .select("id, nome, email, role, status, avatar_url, created_at")
        .eq("is_hidden", false)
        .order("status", { ascending: false })
        .order("created_at", { ascending: true });

      if (!includeAdministrators) teamQuery = teamQuery.eq("role", "PROJETISTA");
      const { data, error } = await teamQuery;
      if (error) throw error;
      return data as unknown as User[];
    },
    refetchInterval: 15_000,
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: MemberStatus }) => {
      if (!administrator?.id || administrator.role !== "ADMIN") {
        throw new Error("Somente o superusuário pode alterar acessos.");
      }

      const { error } = await supabase
        .from("users")
        .update({ status })
        .eq("id", id)
        .eq("role", "PROJETISTA");
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_APPROVALS_QUERY_KEY });
      const label =
        vars.status === "ATIVO"
          ? "aprovado"
          : vars.status === "BLOQUEADO"
            ? "bloqueado"
            : "atualizado";
      toast.success(`Projetista ${label} com sucesso!`);
    },
    onError: (error: Error) => toast.error("Erro ao atualizar status: " + error.message),
  });

  const updateAccess = useMutation({
    mutationFn: async ({ id, role, approve }: { id: string; role: 'ADMIN' | 'PROJETISTA'; approve: boolean }) => {
      const { error } = await supabase.rpc('set_team_access', { p_member_id: id, p_role: role, p_approve: approve });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['team'] });
      queryClient.invalidateQueries({ queryKey: ADMIN_APPROVALS_QUERY_KEY });
      toast.success('Permissões da equipe atualizadas!');
    },
    onError: (error: Error) => toast.error('Erro ao atualizar permissões: ' + error.message),
  });

  const deleteMember = useMutation({
    mutationFn: async ({ id, adminPassword }: DeleteDesignerInput) => {
      if (!administrator?.id || administrator.role !== "ADMIN") {
        throw new Error("Somente o superusuário pode remover usuários.");
      }

      const { data, error } = await supabase.functions.invoke("team-auth", {
        body: { action: "archive", id, adminPassword },
      });
      if (data?.error) throw new Error(data.error);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_APPROVALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["clientes-global"] });
      queryClient.invalidateQueries({ queryKey: ["clientes-agenda"] });
      queryClient.invalidateQueries({ queryKey: ["agendamentos"] });
      queryClient.invalidateQueries({ queryKey: ["distribution-projects"] });
      toast.success("Acesso da projetista bloqueado; projetos e histórico preservados.");
    },
    onError: (error: Error) => toast.error("Erro ao remover usuário: " + error.message),
  });

  const createMember = useMutation({
    mutationFn: async ({ nome, email, password, adminPassword }: CreateDesignerInput) => {
      if (!administrator?.id || administrator.role !== "ADMIN") {
        throw new Error("Somente o superusuário pode adicionar projetistas.");
      }

      const { data, error } = await supabase.functions.invoke("team-auth", {
        body: { action: "create", nome, email, password, adminPassword },
      });
      if (data?.error) throw new Error(data.error);
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ADMIN_APPROVALS_QUERY_KEY });
      toast.success("Projetista adicionada com acesso liberado!");
    },
    onError: (error: Error) => toast.error("Erro ao adicionar projetista: " + error.message),
  });

  const resetPassword = useMutation({
    mutationFn: async ({ id, password, adminPassword }: ResetDesignerPasswordInput) => {
      if (!administrator?.id || administrator.role !== "ADMIN") {
        throw new Error("Somente o superusuário pode definir senhas.");
      }

      const { data, error } = await supabase.functions.invoke("team-auth", {
        body: { action: "reset-password", id, password, adminPassword },
      });
      if (data?.error) throw new Error(data.error);
      if (error) throw error;
      return data;
    },
    onSuccess: () => toast.success("Nova senha definida. Copie e envie para a projetista."),
    onError: (error: Error) => toast.error("Erro ao definir a senha: " + error.message),
  });

  return { ...query, updateAccess, updateStatus, deleteMember, createMember, resetPassword };
}
