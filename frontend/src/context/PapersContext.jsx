import { createContext, useContext, useState } from "react";

const PapersContext = createContext();

export function PapersProvider({ children }) {
  const [papers, setPapers] = useState([]);

  return (
    <PapersContext.Provider
      value={{
        papers,
        setPapers,
      }}
    >
      {children}
    </PapersContext.Provider>
  );
}

export function usePapers() {
  return useContext(PapersContext);
}