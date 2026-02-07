import { useState, useEffect, useCallback } from 'react';
import type { Chore, TeamMember } from '../types';
import { socketService } from '../services/socket';

export const useChores = () => {
  const [chores, setChores] = useState<Chore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    socketService.onChoreCreated((chore: Chore) => {
      setChores((prev) => {
        if (prev.some((c) => c.id === chore.id)) return prev;
        return [...prev, chore];
      });
    });

    socketService.onChoreUpdated((data: { id: string; chore: Chore }) => {
      setChores((prev) =>
        prev.map((c) => (c.id === data.id ? { ...c, ...data.chore } : c))
      );
    });

    socketService.onChoreDeleted((data: { id: string }) => {
      setChores((prev) => prev.filter((c) => c.id !== data.id));
    });

    socketService.onSyncData((data: { chores: Chore[]; teamMembers: TeamMember[] }) => {
      setChores(data.chores);
      setLoading(false);
    });

    return () => {
      socketService.removeAllListeners();
    };
  }, []);

  const addChore = useCallback((chore: Chore) => {
    socketService.emitChoreCreate(chore);
  }, []);

  const updateChore = useCallback((id: string, updates: Partial<Chore>) => {
    socketService.emitChoreUpdate(id, updates);
  }, []);

  const deleteChore = useCallback((id: string) => {
    socketService.emitChoreDelete(id);
  }, []);

  const refreshChores = useCallback(() => {
    socketService.emitSyncRequest();
  }, []);

  return {
    chores,
    loading,
    addChore,
    updateChore,
    deleteChore,
    refreshChores,
  };
};

export const useTeamMembers = (chores: Chore[]) => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    socketService.onMemberCreated((member: TeamMember) => {
      setTeamMembers((prev) => {
        if (prev.some((m) => m.id === member.id)) return prev;
        return [...prev, member];
      });
    });

    socketService.onMemberUpdated((data: { id: string; member: TeamMember }) => {
      setTeamMembers((prev) =>
        prev.map((m) => (m.id === data.id ? { ...m, ...data.member } : m))
      );
    });

    socketService.onMemberDeleted((data: { id: string }) => {
      setTeamMembers((prev) => prev.filter((m) => m.id !== data.id));
    });

    socketService.onSyncData((data: { chores: Chore[]; teamMembers: TeamMember[] }) => {
      setTeamMembers(data.teamMembers);
      setLoading(false);
    });

    return () => {
      socketService.removeAllListeners();
    };
  }, []);

  const addTeamMember = useCallback((member: TeamMember) => {
    socketService.emitMemberCreate(member);
  }, []);

  const updateTeamMember = useCallback((id: string, updates: Partial<TeamMember>) => {
    socketService.emitMemberUpdate(id, updates);
  }, []);

  const deleteTeamMember = useCallback((id: string) => {
    socketService.emitMemberDelete(id);
  }, []);

  const refreshTeamMembers = useCallback(() => {
    socketService.emitSyncRequest();
  }, []);

  const canDeleteMember = useCallback(
    (memberId: string): boolean => {
      return !chores.some((chore) => chore.assignedTo.includes(memberId));
    },
    [chores]
  );

  return {
    teamMembers,
    loading,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    refreshTeamMembers,
    canDeleteMember,
  };
};
