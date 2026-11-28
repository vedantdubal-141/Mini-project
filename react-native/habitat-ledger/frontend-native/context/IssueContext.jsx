import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { initDb } from '../../backend-native/db';
import * as issueRepository from '../../backend-native/repositories/issueRepository';

const IssueContext = createContext();

export function IssueProvider({ children }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const refresh = useCallback(async () => {
    const data = await issueRepository.listIssues();
    setIssues(data);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await initDb();
      if (!mounted) return;
      await refresh();
      setLoading(false);
    })();
    return () => { mounted = false; };
  }, [refresh]);

  const addIssue = async (data) => {
    const created = await issueRepository.createIssue(data);
    await refresh();
    return created;
  };

  const updateStatus = async (id, status) => {
    await issueRepository.updateStatus(id, status);
    await refresh();
  };

  const closeIssue = async (id, closureNote, closureProof = []) => {
    await issueRepository.closeIssue(id, closureNote, closureProof);
    await refresh();
  };

  const togglePin = async (id) => {
    await issueRepository.togglePin(id);
    await refresh();
  };

  const deleteIssue = async (id) => {
    await issueRepository.deleteIssue(id);
    await refresh();
  };

  return (
    <IssueContext.Provider
      value={{
        issues,
        loading,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedStatus,
        setSelectedStatus,
        addIssue,
        updateStatus,
        closeIssue,
        togglePin,
        deleteIssue,
      }}
    >
      {children}
    </IssueContext.Provider>
  );
}

export const useIssues = () => useContext(IssueContext);
