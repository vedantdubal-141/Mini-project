import React, { createContext, useState, useContext, useEffect } from 'react';
import { initDb } from '../../backend-native/db';
import { DEFAULT_PROFILE } from '../../backend-native/constants/profile';
import * as profileRepository from '../../backend-native/repositories/profileRepository';

const ProfileContext = createContext();

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await initDb();
      const saved = await profileRepository.getProfile();
      if (mounted && saved) setProfile(saved);
    })();
    return () => { mounted = false; };
  }, []);

  const updateProfile = async (patch) => {
    const saved = await profileRepository.updateProfile(patch);
    setProfile(saved);
  };

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);
