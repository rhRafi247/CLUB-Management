const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

export const updateCourse = async (courseId, updates) => {
  try {
    const res = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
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

export const addCourse = async (courseData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(courseData),
    });
    if (!res.ok) throw new Error("Failed to add course");
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------User Data Get---------------------------------------
export const getUserData = async (userId) => {
  try {
    const res = await fetch(`${API_BASE_URL}/users`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch user data");
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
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
export const courseApplicationGet = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/course-application`, {
      cache: "no-store",
    });

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to fetch course applications (${res.status})`
      );
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (error) {
    console.error("courseApplicationGet error:", error);
    throw error;
  }
};

// -----------------------------------------Course Complete---------------------------------
export const handleComplete = async (courseOrId) => {
  try {
    // প্যারামিটার হিসেবে পুরো course অবজেক্ট অথবা শুধু id — দুটোই সাপোর্ট করবে
    const courseId =
      typeof courseOrId === "object" ? extractId(courseOrId?._id) : extractId(courseOrId);

    if (!courseId) {
      throw new Error("Course ID is missing");
    }

    // ১. ডাটা আগে আনুন (যদি শুধু id পাঠানো হয়, তবে GET দিয়ে কোর্সের ডাটা নেওয়া)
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

    // নতুন কালেকশনে insert করার সময় পুরনো _id বাদ দিয়ে নতুন ফিল্ড যুক্ত করা
    const { _id, ...restCourse } = courseData;
    const completedPayload = {
      ...restCourse,
      originalCourseId: _id || courseId,
      status: "completed",
      completedAt: new Date().toISOString(),
    };

    // ২. নতুন কালেকশনে POST করা
    const postRes = await fetch(`${API_BASE_URL}/completed-courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(completedPayload),
    });

    if (!postRes.ok) {
      const errMsg = await parseErrorMessage(
        postRes,
        `Failed to save completed course (${postRes.status})`
      );
      throw new Error(errMsg);
    }

    const postResult = await postRes.json();

    // ৩. POST সফল হলে পুরনো কালেকশন থেকে DELETE করা
    const deleteRes = await fetch(`${API_BASE_URL}/courses/${courseId}`, {
      method: "DELETE",
    });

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

async function adjustCourseSeats(courseId, delta) {
  const id = extractId(courseId);
  if (!id || !delta) return null;

  const course = await getCourseById(id);
  const actualCourseId = extractId(course?._id) || id;
  const currentSeats = Number(course?.seatsLeft);

  if (!Number.isFinite(currentSeats)) {
    return null;
  }

  const nextSeatsLeft = Math.max(0, currentSeats + delta);
  await updateCourse(actualCourseId, { seatsLeft: nextSeatsLeft });
  return nextSeatsLeft;
}

// -----------------------------------------Application Approve---------------------------------
export const approveApplication = async (application) => {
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

    // ১. সিলেক্টেড স্টুডেন্ট কালেকশনে POST করা
    const postRes = await fetch(`${API_BASE_URL}/selected-students`, {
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
    });

    if (!postRes.ok) {
      const errMsg = await parseErrorMessage(
        postRes,
        `Failed to approve application (${postRes.status})`
      );
      throw new Error(errMsg);
    }

    const postResult = await postRes.json();

    // ২. বর্তমান অ্যাপ্লিকেশন লিস্ট থেকে DELETE করা
    const deleteRes = await fetch(
      `${API_BASE_URL}/course-application/${applicationId}`,
      {
        method: "DELETE",
      }
    );

    if (!deleteRes.ok) {
      const errMsg = await parseErrorMessage(
        deleteRes,
        `Approved student, but failed to remove application (${deleteRes.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await deleteRes.json();

    // ৩. ব্যাকএন্ড সিট আপডেট না পাঠালে তবেই ক্লায়েন্ট থেকে ১ কমানো (ডাবল কমানো এড়াতে)
    let updatedSeatsLeft =
      typeof postResult?.seatsLeft === "number" ? postResult.seatsLeft : null;
    const actualCourseId = extractId(targetCourse?._id) || courseId;
    if (
      postResult?.seatsLeft === undefined &&
      actualCourseId &&
      currentSeats !== null
    ) {
      updatedSeatsLeft = Math.max(0, currentSeats - 1);
      await updateCourse(actualCourseId, { seatsLeft: updatedSeatsLeft });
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
export const rejectApplication = async (applicationId) => {
  try {
    const id = extractId(applicationId);
    if (!id) {
      throw new Error("Application ID is missing");
    }

    const deleteRes = await fetch(`${API_BASE_URL}/course-application/${id}`, {
      method: "DELETE",
    });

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
export const selectedStudent = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/selected-students`, {
      cache: "no-store",
    });

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to fetch selected students (${res.status})`
      );
      throw new Error(errMsg);
    }

    return await res.json();
  } catch (error) {
    console.error("selectedStudent error:", error);
    throw error;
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

export const getCourseEnrolledStudents = async (courseId) => {
  const id = extractId(courseId);
  if (!id) {
    throw new Error("Course ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/selected-students/course/${id}`, {
      cache: "no-store",
    });

    // Fallback to filtering `/selected-students` until dedicated course route exists on the server.
    if (res.status === 404) {
      const allSelected = await selectedStudent();
      const list = Array.isArray(allSelected) ? allSelected : [];
      return list.filter(
        (student) => extractId(student?.courseId) === id
      );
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
  courseId = null
) => {
  const id = extractId(selectedStudentId);
  if (!id) {
    throw new Error("Enrolled student ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/selected-students/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const errMsg = await parseErrorMessage(
        res,
        `Failed to remove enrolled student (${res.status})`
      );
      throw new Error(errMsg);
    }

    const deleteResult = await res.json();

    // ব্যাকএন্ড সিট আপডেট না পাঠালে তবেই ক্লায়েন্ট থেকে ১ বাড়ানো (ডাবল বাড়ানো এড়াতে)
    let updatedSeatsLeft =
      typeof deleteResult?.seatsLeft === "number"
        ? deleteResult.seatsLeft
        : null;
    if (deleteResult?.seatsLeft === undefined && courseId) {
      try {
        updatedSeatsLeft = await adjustCourseSeats(courseId, 1);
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

// ------------------------------------------------------Get Events Data---------------------------------------
export const getEventsData = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/events`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch events data");
    return await res.json();
  } catch (error) {
    console.error(error);
    throw error;
  }
};

// ------------------------------------------------------Add Event---------------------------------------
export const addEvent = async (eventData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventData),
    });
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
export const updateEvent = async (eventId, updates) => {
  const id = extractId(eventId);
  if (!id) {
    throw new Error("Event ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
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
export const deleteEvent = async (eventId) => {
  const id = extractId(eventId);
  if (!id) {
    throw new Error("Event ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: "DELETE",
    });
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
export const addProject = async (projectData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(projectData),
    });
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
export const updateProject = async (projectId, updates) => {
  const id = extractId(projectId);
  if (!id) {
    throw new Error("Project ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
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
export const deleteProject = async (projectId) => {
  const id = extractId(projectId);
  if (!id) {
    throw new Error("Project ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/projects/${id}`, {
      method: "DELETE",
    });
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

export const addGalleryItem = async (galleryData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/gallery`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(galleryData),
    });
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

export const updateGalleryItem = async (galleryId, updates) => {
  const id = extractId(galleryId);
  if (!id) {
    throw new Error("Gallery ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/gallery/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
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

export const deleteGalleryItem = async (galleryId) => {
  const id = extractId(galleryId);
  if (!id) {
    throw new Error("Gallery ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/gallery/${id}`, {
      method: "DELETE",
    });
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
  { throwOnError = false } = {}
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

    const res = await fetch(url, { cache: "no-store" });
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

export const addAssignment = async (assignmentData) => {
  try {
    const res = await fetch(`${API_BASE_URL}/assignments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(assignmentData),
    });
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

export const updateAssignment = async (assignmentId, updates) => {
  const id = extractId(assignmentId);
  if (!id) {
    throw new Error("Assignment ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/assignments/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });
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

export const deleteAssignment = async (assignmentId) => {
  const id = extractId(assignmentId);
  if (!id) {
    throw new Error("Assignment ID is missing");
  }

  try {
    const res = await fetch(`${API_BASE_URL}/assignments/${id}`, {
      method: "DELETE",
    });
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