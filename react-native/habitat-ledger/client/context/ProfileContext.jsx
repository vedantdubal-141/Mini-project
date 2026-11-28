import React, { createContext, useState, useContext } from 'react';

const ProfileContext = createContext();

const DEFAULT_PROFILE = {
  fullName: 'Alex Morgan',
  unit: 'Unit 4B',
  email: 'alex.morgan@example.com',
  phone: '+1 555 0104',
  moveInDate: '2026-01-15',
  leaseEnd: '2026-12-31',
  emergencyName: 'Sam Morgan',
  emergencyPhone: '+1 555 0188',
  propertyManager: 'Building Management Office',
  gateCode: '4B-1204',
};

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  const updateProfile = (patch) =>
    setProfile((prev) => ({ ...prev, ...patch }));

  return (
    <ProfileContext.Provider value={{ profile, updateProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => useContext(ProfileContext);
