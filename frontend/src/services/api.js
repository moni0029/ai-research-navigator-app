export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";
// =========================================
// AUTHENTICATION CONFIGURATION
// =========================================

const AUTH_TOKEN_KEY = "research_navigator_token";
const USER_KEY = "research_navigator_user";

// =========================================
// STORAGE MANAGEMENT
// =========================================

function getAuthStorage() {
  // Prefer persistent storage when a remembered session exists.
  if (localStorage.getItem(AUTH_TOKEN_KEY)) {
    return localStorage;
  }

  if (sessionStorage.getItem(AUTH_TOKEN_KEY)) {
    return sessionStorage;
  }

  return null;
}

export function getAuthToken() {
  return (
    localStorage.getItem(AUTH_TOKEN_KEY) ||
    sessionStorage.getItem(AUTH_TOKEN_KEY)
  );
}

function saveAuthToken(token, rememberMe = true) {
  if (!token) {
    throw new Error("Authentication token was not received.");
  }

  // Avoid keeping duplicate or outdated sessions.
  clearAuthData();

  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(AUTH_TOKEN_KEY, token);
}

export function clearAuthData() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  const user =
    localStorage.getItem(USER_KEY) ||
    sessionStorage.getItem(USER_KEY);

  if (!user) {
    return null;
  }

  try {
    return JSON.parse(user);
  } catch {
    clearAuthData();
    return null;
  }
}

function saveUser(user) {
  if (!user) return;

  const storage = getAuthStorage();

  if (!storage) return;

  storage.setItem(USER_KEY, JSON.stringify(user));
}

// =========================================
// API RESPONSE HANDLER
// =========================================

async function parseResponse(response, fallbackMessage) {
  let data;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail =
      typeof data?.detail === "string"
        ? data.detail
        : `${fallbackMessage} (${response.status})`;

    throw new Error(detail);
  }

  return data;
}

// =========================================
// AUTHENTICATION HEADERS
// =========================================

function getAuthHeaders() {
  const token = getAuthToken();

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

// =========================================
// USER REGISTRATION
// =========================================

export async function registerUser(userData) {
  const response = await fetch(
    `${API_BASE_URL}/auth/register`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        full_name: userData.full_name,
        email: userData.email,
        password: userData.password,
        university: userData.university,
        research_interests: userData.research_interests,
      }),
    }
  );

  return parseResponse(
    response,
    "User registration failed"
  );
}

// =========================================
// USER LOGIN
// =========================================

export async function loginUser(credentials) {
  const response = await fetch(
    `${API_BASE_URL}/auth/login`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        email: credentials.email,
        password: credentials.password,
      }),
    }
  );

  const data = await parseResponse(
    response,
    "Login failed"
  );

  // Save token according to Remember Me selection.
  saveAuthToken(
    data.access_token,
    credentials.rememberMe !== false
  );

  // Save profile in the same storage.
  saveUser(data.user);

  return data;
}

// =========================================
// GET LOGGED-IN USER PROFILE
// =========================================

export async function getMyProfile() {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please log in first.");
  }

  const response = await fetch(
    `${API_BASE_URL}/auth/me`,
    {
      method: "GET",

      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const user = await parseResponse(
    response,
    "Unable to retrieve user profile"
  );

  saveUser(user);

  return user;
}

// =========================================
// USER LOGOUT
// =========================================

export function logoutUser() {
  clearAuthData();
}

// =========================================
// CHECK AUTHENTICATION STATUS
// =========================================

export function isAuthenticated() {
  return Boolean(getAuthToken());
}

// =========================================
// EXISTING RESEARCH INTELLIGENCE FEATURE
// =========================================

export async function getResearchIntelligence(papers) {
  const formData = new FormData();

  papers.forEach((paper) => {
    formData.append("papers", JSON.stringify(paper));
  });

  const response = await fetch(
    `${API_BASE_URL}/research-intelligence`,
    {
      method: "POST",

      headers: {
        ...getAuthHeaders(),
      },

      body: formData,
    }
  );

  return parseResponse(
    response,
    "Research Intelligence API failed"
  );
}

// =========================================
// PDF UPLOAD
// =========================================

export async function uploadResearchPDF(file) {
  if (!file) {
    throw new Error("Please choose a PDF file first.");
  }

  const isPdf =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    throw new Error("Please select a PDF file.");
  }

  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/research-assistant/upload`,
    {
      method: "POST",

      headers: {
        ...getAuthHeaders(),
      },

      body: formData,
    }
  );

  return parseResponse(
    response,
    "PDF upload failed"
  );
}

// =========================================
// ASK RESEARCH PAPER QUESTION
// =========================================

export async function askResearchPaperQuestion(
  pages,
  question
) {
  if (!Array.isArray(pages) || pages.length === 0) {
    throw new Error(
      "Upload a research paper before asking a question."
    );
  }

  if (!question || !question.trim()) {
    throw new Error("Please enter a question.");
  }

  const response = await fetch(
    `${API_BASE_URL}/research-assistant/ask`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        ...getAuthHeaders(),
      },

      body: JSON.stringify({
        pages,
        question: question.trim(),
      }),
    }
  );

  return parseResponse(
    response,
    "Research assistant request failed"
  );
}

// =========================================
// SEARCH RESEARCH PAPERS
// =========================================

export async function searchResearchPapers(query) {
  if (!query || !query.trim()) {
    throw new Error("Please enter a search query.");
  }

  const params = new URLSearchParams({
    query: query.trim(),
  });

  const response = await fetch(
    `${API_BASE_URL}/search?${params.toString()}`,
    {
      headers: {
        ...getAuthHeaders(),
      },
    }
  );

  const data = await parseResponse(
    response,
    "Research paper search failed"
  );

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.papers)) {
    return data.papers;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

// =========================================
// FORGOT PASSWORD
// =========================================

export async function forgotPassword(email) {
  const response = await fetch(
    `${API_BASE_URL}/auth/forgot-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    }
  );

  return parseResponse(
    response,
    "Unable to request password reset"
  );
}


// =========================================
// RESET PASSWORD
// =========================================

export async function resetPassword(token, newPassword) {
  const response = await fetch(
    `${API_BASE_URL}/auth/reset-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token,
        new_password: newPassword,
      }),
    }
  );

  return parseResponse(
    response,
    "Password reset failed"
  );
}
// ==========================================
// PERSONAL RESEARCH LIBRARY API
// ==========================================

const getLibraryHeaders = () => {
  const token = getAuthToken();

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};


// 1. Save a research paper
export const saveResearchPaper = async (paper) => {
  const response = await fetch(
    `${API_BASE_URL}/library/papers`,
    {
      method: "POST",
      headers: getLibraryHeaders(),
      body: JSON.stringify({
        title: paper.title,
        authors: Array.isArray(paper.authors)
          ? paper.authors
          : paper.authors
            ? [paper.authors]
            : [],
        published: paper.published || null,
        summary: paper.summary || "",
        pdf_url: paper.pdf || paper.pdf_url || null,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to save paper."
    );
  }

  return data;
};


// 2. Get all saved papers
export const getSavedPapers = async (search = "") => {
  const query = search
    ? `?q=${encodeURIComponent(search)}`
    : "";

  const response = await fetch(
    `${API_BASE_URL}/library/papers${query}`,
    {
      method: "GET",
      headers: getLibraryHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to fetch saved papers."
    );
  }

  return data;
};


// 3. Get a particular saved paper
export const getSavedPaperById = async (paperId) => {
  const response = await fetch(
    `${API_BASE_URL}/library/papers/${paperId}`,
    {
      method: "GET",
      headers: getLibraryHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to fetch paper."
    );
  }

  return data;
};


// 4. Delete a saved paper
export const deleteSavedPaper = async (paperId) => {
  const response = await fetch(
    `${API_BASE_URL}/library/papers/${paperId}`,
    {
      method: "DELETE",
      headers: getLibraryHeaders(),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Unable to delete paper."
    );
  }

  return data;
};