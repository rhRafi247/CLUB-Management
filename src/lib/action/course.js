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

// ---------------------------------------Course Data Get---------------------------------------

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
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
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
    const res = await fetch(`${API_BASE_URL}/course-application`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(applicationData),
    });
    if (!res.ok) throw new Error("Failed to add course application");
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

// -----------------------------------------Application Approve---------------------------------
export const approveApplication = async (application) => {
  try {
    const applicationId = extractId(application?._id);
    if (!applicationId) {
      throw new Error("Application ID is missing");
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

    return {
      applicationId,
      postResult,
      deleteResult,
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