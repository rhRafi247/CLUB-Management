const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

let cachedJwtToken = "";
let cachedJwtExpiresAt = 0;
let inflightJwtRequest = null;

export function clearJwtCache() {
  cachedJwtToken = "";
  cachedJwtExpiresAt = 0;
  inflightJwtRequest = null;
}

async function getClientJwtToken() {
  if (typeof window === "undefined") return "";

  if (cachedJwtToken && Date.now() < cachedJwtExpiresAt - 30_000) {
    return cachedJwtToken;
  }

  if (!inflightJwtRequest) {
    inflightJwtRequest = fetch("/api/jwt", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          clearJwtCache();
          return "";
        }
        const data = await res.json().catch(() => ({}));
        const token = typeof data?.token === "string" ? data.token : "";
        const expiresAt =
          typeof data?.expiresAt === "number"
            ? data.expiresAt
            : Date.now() + 14 * 60 * 1000;
        cachedJwtToken = token;
        cachedJwtExpiresAt = expiresAt;
        return token;
      })
      .catch(() => {
        clearJwtCache();
        return "";
      })
      .finally(() => {
        inflightJwtRequest = null;
      });
  }

  return inflightJwtRequest;
}

async function getAuthHeaders(explicitToken) {
  const token =
    typeof explicitToken === "string" && explicitToken.trim()
      ? explicitToken.trim()
      : await getClientJwtToken();

  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function authorizedFetch(url, options = {}, explicitToken) {
  const authHeaders = await getAuthHeaders(explicitToken);
  const mergedHeaders = {
    ...authHeaders,
    ...(options.headers || {}),
  };

  let res = await fetch(url, {
    ...options,
    credentials: "include",
    headers: mergedHeaders,
  });

  if (
    res.status === 401 &&
    !explicitToken &&
    typeof window !== "undefined"
  ) {
    clearJwtCache();
    const freshAuthHeaders = await getAuthHeaders();
    if (freshAuthHeaders.Authorization) {
      res = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
          ...freshAuthHeaders,
          ...(options.headers || {}),
        },
      });
    }
  }

  return res;
}

function extractId(idOrObj) {
  if (!idOrObj) return null;
  if (typeof idOrObj === "object" && idOrObj.$oid) return idOrObj.$oid;
  return String(idOrObj);
}

async function parseErrorMessage(res, fallbackMessage) {
  let msg = fallbackMessage;
  try {
    const data = await res.json();
    if (data?.message) msg = data.message;
  } catch {
    // keep the default message
  }
  return msg;
}

function normalizeFetchError(error, fallbackMessage) {
  if (error instanceof TypeError || error?.name === "AggregateError") {
    return new Error(
      `Unable to reach API server (${API_BASE_URL}). Please ensure the backend server is running.`
    );
  }
  if (error instanceof Error && error.message) {
    return error;
  }
  return new Error(fallbackMessage);
}

// ------------------------------------------------------Get Courses Data---------------------------------------
export const getData = async ({ throwOnError = false } = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/courses`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Failed to load courses (${res.status})`);
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (throwOnError) throw error;
    return [];
  }
};

// ---------------------------------------Course Data Update---------------------------------------
export const updateCourse = async (courseId, updates, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/courses/${courseId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update course (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ---------------------------------------------Course Data Add--------------------------------------
export const addCourse = async (courseData, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/courses`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(courseData),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(res, "Failed to add course");
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------User Data Get---------------------------------------
export const getUserData = async ({ token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/users`,
      { cache: "no-store" },
      token
    );
    if (!res.ok) throw new Error("Failed to fetch user data");
    return await res.json();
  } catch (error) {
    throw normalizeFetchError(error, "Failed to fetch user data");
  }
};

// ------------------------------------------------------User Role Update---------------------------------------
export const updateUserRole = async (userId, role) => {
  const id = extractId(userId);
  if (!id) {
    throw new Error("User ID is missing");
  }

  try {
    const res = await fetch("/api/members/role", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: id, role }),
    });
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update user role (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------Course Application Data Add--------------------------------------
export const addCourseApplication = async (applicationData) => {
  try {
    const res = await fetch("/api/course-applications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(applicationData),
    });
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        "Failed to add course application"
      );
      const err = new Error(errMsg);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// -----------------------------------------------Course Application Data Get-------------------------------------
export const courseApplicationGet = async ({ token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/course-application`,
      { cache: "no-store" },
      token
    );

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to fetch course applications (${res.status})`
      );
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (error) {
    throw normalizeFetchError(
      error,
      "Failed to fetch course applications"
    );
  }
};

// -----------------------------------------Course Complete---------------------------------
export const handleComplete = async (courseOrId, { token } = {}) => {
  try {
    const courseId =
      typeof courseOrId === "object"
        ? extractId(courseOrId?._id)
        : extractId(courseOrId);

    if (!courseId) {
      throw new Error("Course ID is missing");
    }

    let courseData = typeof courseOrId === "object" ? { ...courseOrId } : null;

    if (!courseData) {
      const getRes = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
        cache: "no-store",
      });
      if (!getRes.ok) {
        throw new Error(`Failed to load course details (${getRes.status})`);
      }
      courseData = await getRes.json();
    }

    const { _id, ...restCourse } = courseData;
    const completedPayload = {
      ...restCourse,
      originalCourseId: _id || courseId,
      status: "completed",
      completedAt: new Date().toISOString(),
    };

    const postRes = await authorizedFetch(
      `${API_BASE_URL}/completed-courses`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(completedPayload),
      },
      token
    );

    if (!postRes.ok) {
      const errMsg = await parseErrorMessage(
        postRes,
        `Failed to save completed course (${postRes.status})`
      );
      throw new Error(errMsg);
    }

    const postResult = await postRes.json();

    const deleteRes = await authorizedFetch(
      `${API_BASE_URL}/courses/${courseId}`,
      { method: "DELETE" },
      token
    );

    if (!deleteRes.ok) {
      const errMsg = await parseErrorMessage(
        deleteRes,
        `Failed to delete course (${deleteRes.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await deleteRes.json();

    return {
      postResult,
      deleteResult,
    };
  } catch (error) {
    console.error("handleComplete error:", error);
    throw error;
  }
};

async function adjustCourseSeats(courseId, delta, { token } = {}) {
  const id = extractId(courseId);
  if (!id || !delta) return null;

  const course = await getCourseById(id);
  const actualCourseId = extractId(course?._id) || id;
  const currentSeats = Number(course?.seatsLeft);

  if (!Number.isFinite(currentSeats)) {
    return null;
  }

  const nextSeatsLeft = Math.max(0, currentSeats + delta);
  await updateCourse(actualCourseId, { seatsLeft: nextSeatsLeft }, { token });
  return nextSeatsLeft;
}

// -----------------------------------------Application Approve---------------------------------
export const approveApplication = async (application, { token } = {}) => {
  try {
    const applicationId = extractId(application?._id);
    if (!applicationId) {
      throw new Error("Application ID is missing");
    }

    const courseId = extractId(application?.courseId);
    let targetCourse = null;
    let currentSeats = null;

    if (courseId) {
      targetCourse = await getCourseById(courseId);
      const parsedSeats = Number(targetCourse?.seatsLeft);
      if (
        targetCourse?.seatsLeft !== undefined &&
        targetCourse?.seatsLeft !== null &&
        Number.isFinite(parsedSeats)
      ) {
        if (parsedSeats <= 0) {
          throw new Error("No seats left for this course");
        }
        currentSeats = parsedSeats;
      }
    }

    const { _id, ...applicationPayload } = application;

    const postRes = await authorizedFetch(
      `${API_BASE_URL}/selected-students`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...applicationPayload,
          originalApplicationId: applicationId,
          status: "approved",
          selectedAt: new Date().toISOString(),
        }),
      },
      token
    );

    if (!postRes.ok) {
      const errMsg = await parseErrorMessage(
        postRes,
        `Failed to approve application (${postRes.status})`
      );
      throw new Error(errMsg);
    }

    const postResult = await postRes.json();

    const deleteRes = await authorizedFetch(
      `${API_BASE_URL}/course-application/${applicationId}`,
      { method: "DELETE" },
      token
    );

    if (!deleteRes.ok) {
      const errMsg = await parseErrorMessage(
        deleteRes,
        `Approved student, but failed to remove application (${deleteRes.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await deleteRes.json();

    let updatedSeatsLeft =
      typeof postResult?.seatsLeft === "number" ? postResult.seatsLeft : null;
    const actualCourseId = extractId(targetCourse?._id) || courseId;
    if (
      postResult?.seatsLeft === undefined &&
      actualCourseId &&
      currentSeats !== null
    ) {
      updatedSeatsLeft = Math.max(0, currentSeats - 1);
      await updateCourse(
        actualCourseId,
        { seatsLeft: updatedSeatsLeft },
        { token }
      );
    }

    return {
      applicationId,
      postResult,
      deleteResult,
      seatsLeft: updatedSeatsLeft,
    };
  } catch (error) {
    console.error("approveApplication error:", error);
    throw error;
  }
};

// -----------------------------------------Application Reject---------------------------------
export const rejectApplication = async (applicationId, { token } = {}) => {
  try {
    const id = extractId(applicationId);
    if (!id) {
      throw new Error("Application ID is missing");
    }

    const deleteRes = await authorizedFetch(
      `${API_BASE_URL}/course-application/${id}`,
      { method: "DELETE" },
      token
    );

    if (!deleteRes.ok) {
      const errMsg = await parseErrorMessage(
        deleteRes,
        `Failed to reject application (${deleteRes.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await deleteRes.json();

    return {
      applicationId: id,
      deleteResult,
    };
  } catch (error) {
    console.error("rejectApplication error:", error);
    throw error;
  }
};

// -------------------------------------------------------Selected Student Data Get-------------------------------------
export const selectedStudent = async ({ token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/selected-students`,
      { cache: "no-store" },
      token
    );

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to fetch selected students (${res.status})`
      );
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (error) {
    throw normalizeFetchError(error, "Failed to fetch selected students");
  }
};

// ------------------------------------------------Single Course & Enrolled Students-------------------------------------
export const getCourseById = async (courseId) => {
  const id = extractId(courseId);
  if (!id) {
    throw new Error("Course ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/courses/${id}`, {
      cache: "no-store",
    });

    if (res.status === 404) {
      const allCourses = await getData({ throwOnError: true });
      const matched = allCourses.find(
        (course) => extractId(course?._id ?? course?.id) === id
      );
      if (!matched) {
        throw new Error("Course not found");
      }
      return matched;
    }

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to load course (${res.status})`
      );
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (error) {
    console.error("getCourseById error:", error);
    throw error;
  }
};

export const getCourseEnrolledStudents = async (courseId, { token } = {}) => {
  const id = extractId(courseId);
  if (!id) {
    throw new Error("Course ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/selected-students/course/${id}`,
      { cache: "no-store" },
      token
    );

    if (res.status === 404) {
      const allSelected = await selectedStudent({ token });
      const list = Array.isArray(allSelected) ? allSelected : [];
      return list.filter((student) => extractId(student?.courseId) === id);
    }

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to fetch enrolled students (${res.status})`
      );
      throw new Error(errMsg);
    }

    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("getCourseEnrolledStudents error:", error);
    throw error;
  }
};

export const removeEnrolledStudent = async (
  selectedStudentId,
  courseId = null,
  { token } = {}
) => {
  const id = extractId(selectedStudentId);
  if (!id) {
    throw new Error("Enrolled student ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/selected-students/${id}`,
      { method: "DELETE" },
      token
    );

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to remove enrolled student (${res.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await res.json();

    let updatedSeatsLeft =
      typeof deleteResult?.seatsLeft === "number"
        ? deleteResult.seatsLeft
        : null;
    if (deleteResult?.seatsLeft === undefined && courseId) {
      try {
        updatedSeatsLeft = await adjustCourseSeats(courseId, 1, { token });
      } catch (seatErr) {
        console.warn("Could not restore course seat count:", seatErr);
      }
    }

    return {
      ...deleteResult,
      seatsLeft: updatedSeatsLeft,
    };
  } catch (error) {
    console.error("removeEnrolledStudent error:", error);
    throw error;
  }
};

function getEventTimestampScore(event) {
  const created = event?.createdAt;
  if (created) {
    const rawDate =
      typeof created === "object" && created.$date ? created.$date : created;
    const ms = new Date(rawDate).getTime();
    if (Number.isFinite(ms)) return ms;
  }

  const id = extractId(event?._id ?? event?.id);
  if (id && /^[0-9a-f]{24}$/i.test(id)) {
    return parseInt(id.slice(0, 8), 16) * 1000;
  }

  return 0;
}

// ------------------------------------------------------Get Events Data---------------------------------------
export const getEventsData = async ({ throwOnError = false } = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/events`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Failed to fetch events (${res.status})`);
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return [...data].sort(
      (a, b) => getEventTimestampScore(b) - getEventTimestampScore(a)
    );
  } catch (error) {
    if (throwOnError) {
      throw normalizeFetchError(error, "Failed to fetch events");
    }
    return [];
  }
};

// ------------------------------------------------------Add Event---------------------------------------
export const addEvent = async (eventData, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/events`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(res, "Failed to add event");
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Update Event---------------------------------------
export const updateEvent = async (eventId, updates, { token } = {}) => {
  const id = extractId(eventId);
  if (!id) {
    throw new Error("Event ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/events/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update event (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Delete Event---------------------------------------
export const deleteEvent = async (eventId, { token } = {}) => {
  const id = extractId(eventId);
  if (!id) {
    throw new Error("Event ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/events/${id}`,
      { method: "DELETE" },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to delete event (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Get Projects Data---------------------------------------
export const getProjectsData = async ({ throwOnError = false } = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/projects`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch projects (${res.status})`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (throwOnError) throw error;
    return [];
  }
};

// ------------------------------------------------------Add Project---------------------------------------
export const addProject = async (projectData, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/projects`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(projectData),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to add project (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Update Project---------------------------------------
export const updateProject = async (projectId, updates, { token } = {}) => {
  const id = extractId(projectId);
  if (!id) {
    throw new Error("Project ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/projects/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update project (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Delete Project---------------------------------------
export const deleteProject = async (projectId, { token } = {}) => {
  const id = extractId(projectId);
  if (!id) {
    throw new Error("Project ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/projects/${id}`,
      { method: "DELETE" },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to delete project (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Gallery API---------------------------------------
export const getGalleryData = async ({ throwOnError = false } = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/gallery`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch gallery items (${res.status})`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (throwOnError) throw error;
    return [];
  }
};

export const addGalleryItem = async (galleryData, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/gallery`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(galleryData),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to add gallery item (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const updateGalleryItem = async (
  galleryId,
  updates,
  { token } = {}
) => {
  const id = extractId(galleryId);
  if (!id) {
    throw new Error("Gallery ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/gallery/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update gallery item (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const deleteGalleryItem = async (galleryId, { token } = {}) => {
  const id = extractId(galleryId);
  if (!id) {
    throw new Error("Gallery ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/gallery/${id}`,
      { method: "DELETE" },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to delete gallery item (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Completed Courses Get---------------------------------------
export const getCompletedCourses = async ({ throwOnError = false } = {}) => {
  try {
    const res = await fetch(`${API_BASE_URL}/completed-courses`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch completed courses (${res.status})`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (throwOnError) throw error;
    return [];
  }
};

// ------------------------------------------------------Assignments API---------------------------------------
export const getAssignments = async (
  filters = {},
  { throwOnError = false, token } = {}
) => {
  try {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters || {})) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
    const queryString = params.toString();
    const url = `${API_BASE_URL}/assignments${queryString ? `?${queryString}` : ""}`;

    const res = await authorizedFetch(url, { cache: "no-store" }, token);
    if (!res.ok) {
      throw new Error(`Failed to fetch assignments (${res.status})`);
    }
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    if (throwOnError) throw error;
    return [];
  }
};

export const addAssignment = async (assignmentData, { token } = {}) => {
  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/assignments`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(assignmentData),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to add assignment (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const updateAssignment = async (
  assignmentId,
  updates,
  { token } = {}
) => {
  const id = extractId(assignmentId);
  if (!id) {
    throw new Error("Assignment ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/assignments/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to update assignment (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const deleteAssignment = async (assignmentId, { token } = {}) => {
  const id = extractId(assignmentId);
  if (!id) {
    throw new Error("Assignment ID is missing");
  }

  try {
    const res = await authorizedFetch(
      `${API_BASE_URL}/assignments/${id}`,
      { method: "DELETE" },
      token
    );
    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to delete assignment (${res.status})`
      );
      throw new Error(errMsg);
    }
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};
