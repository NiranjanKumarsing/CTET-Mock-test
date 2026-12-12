import React, { createContext, useContext, useState } from 'react';

const ExamSetupContext = createContext(null);

export function ExamSetupProvider({ children }) {
  const [paperType, setPaperType] = useState(() => sessionStorage.getItem('ctet_paperType') || null);
  const [languages, setLanguages] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('ctet_languages') || '[]');
    } catch {
      return [];
    }
  });
  const [paperIISubjectGroup, setPaperIISubjectGroup] = useState(
    () => sessionStorage.getItem('ctet_paperIISubject') || null
  );

  const selectPaper = (paper) => {
    setPaperType(paper);
    sessionStorage.setItem('ctet_paperType', paper);
    if (paper === 'PAPER_I') {
      setPaperIISubjectGroup(null);
      sessionStorage.removeItem('ctet_paperIISubject');
    }
  };

  const updateLanguages = (langs) => {
    setLanguages(langs);
    sessionStorage.setItem('ctet_languages', JSON.stringify(langs));
  };

  const toggleLanguage = (lang) => {
    setLanguages((prev) => {
      const next = prev.includes(lang)
        ? prev.filter((l) => l !== lang)
        : prev.length < 2
        ? [...prev, lang]
        : prev;
      sessionStorage.setItem('ctet_languages', JSON.stringify(next));
      return next;
    });
  };

  const selectPaperIISubject = (group) => {
    setPaperIISubjectGroup(group);
    sessionStorage.setItem('ctet_paperIISubject', group);
  };

  const resetSetup = () => {
    setPaperType(null);
    setLanguages([]);
    setPaperIISubjectGroup(null);
    sessionStorage.removeItem('ctet_paperType');
    sessionStorage.removeItem('ctet_languages');
    sessionStorage.removeItem('ctet_paperIISubject');
  };

  const setup = {
    paperType,
    languages,
    paperIISubjectGroup,
  };

  return (
    <ExamSetupContext.Provider
      value={{
        setup,
        paperType,
        languages,
        paperIISubjectGroup,
        selectPaper,
        updateLanguages,
        toggleLanguage,
        selectPaperIISubject,
        resetSetup,
      }}
    >
      {children}
    </ExamSetupContext.Provider>
  );
}

export function useExamSetup() {
  const ctx = useContext(ExamSetupContext);
  if (!ctx) throw new Error('useExamSetup must be used inside ExamSetupProvider');
  return ctx;
}
