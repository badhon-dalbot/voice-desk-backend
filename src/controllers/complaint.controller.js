import prisma from "../config/prisma.js";
import { OFFICER_STATUS_TRANSITIONS } from "../constants/complaintStatusTransitions.js";
import { uploadImage } from "../services/cloudinary.service.js";

export const createComplaint = async (req, res, next) => {
  try {
    const {
      title,
      description,
      categoryId,
      locationAddress,
      latitude,
      longitude,
    } = req.body;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      !title.trim() ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 200 characters",
      });
    }

    let parsedCategoryId = null;

    if (categoryId !== undefined && categoryId !== null && categoryId !== "") {
      parsedCategoryId = Number(categoryId);

      if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      const category = await prisma.category.findUnique({
        where: { categoryId: parsedCategoryId },
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Category not found",
        });
      }
    }

    if (
      locationAddress !== undefined &&
      locationAddress !== null &&
      typeof locationAddress !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Location address must be a string",
      });
    }

    const parsedLatitude =
      latitude !== undefined && latitude !== null && latitude !== ""
        ? Number(latitude)
        : null;

    const parsedLongitude =
      longitude !== undefined && longitude !== null && longitude !== ""
        ? Number(longitude)
        : null;

    if (
      (parsedLatitude !== null &&
        (!Number.isFinite(parsedLatitude) ||
          parsedLatitude < -90 ||
          parsedLatitude > 90)) ||
      (parsedLongitude !== null &&
        (!Number.isFinite(parsedLongitude) ||
          parsedLongitude < -180 ||
          parsedLongitude > 180))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid latitude or longitude",
      });
    }

    const uploadedImages = [];

    if (req.files?.length) {
      for (const file of req.files) {
        const uploadedImage = await uploadImage(file.buffer);
        uploadedImages.push(uploadedImage);
      }
    }

    const trackingNumber = `VD-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;

    const complaint = await prisma.complaint.create({
      data: {
        trackingNumber,
        citizenId: req.user.userId,
        submittedBy: req.user.userId,
        title: title.trim(),
        description: description.trim(),
        categoryId: parsedCategoryId,
        locationAddress: locationAddress?.trim() || null,
        latitude: parsedLatitude,
        longitude: parsedLongitude,
        inputType: "TEXT",
        status: "SUBMITTED",

        images: {
          create: uploadedImages.map((image) => ({
            imageUrl: image.imageUrl,
          })),
        },
        statusHistory: {
          create: {
            previousStatus: null,
            newStatus: "SUBMITTED",
            changedBy: req.user.userId,
            note: "Complaint submitted",
          },
        },
      },
      select: {
        complaintId: true,
        trackingNumber: true,
        title: true,
        description: true,
        categoryId: true,
        departmentId: true,
        locationAddress: true,
        latitude: true,
        longitude: true,
        inputType: true,
        status: true,
        createdAt: true,
        images: {
          select: {
            imageId: true,
            imageUrl: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully",
      data: {
        complaint: {
          ...complaint,
          complaintId: complaint.complaintId.toString(),
          departmentId: complaint.departmentId?.toString() ?? null,
          latitude: complaint.latitude?.toString() ?? null,
          longitude: complaint.longitude?.toString() ?? null,
          images: complaint.images.map((image) => ({
            imageId: image.imageId.toString(),
            imageUrl: image.imageUrl,
          })),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyComplaints = async (req, res, next) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;

    if (page < 1 || limit < 1 || limit > 50) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters",
      });
    }

    const skip = (page - 1) * limit;

    const where = {
      citizenId: req.user.userId,
    };

    const [complaints, totalComplaints] = await prisma.$transaction([
      prisma.complaint.findMany({
        where,
        select: {
          complaintId: true,
          trackingNumber: true,
          title: true,
          category: {
            select: {
              categoryName: true,
            },
          },
          department: {
            select: {
              departmentName: true,
            },
          },
          severity: true,
          status: true,
          createdAt: true,
          resolvedAt: true,
          images: {
            select: {
              imageId: true,
              imageUrl: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      prisma.complaint.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        complaints: complaints.map((complaint) => ({
          ...complaint,
          complaintId: complaint.complaintId.toString(),
          images: complaint.images.map((image) => ({
            ...image,
            imageId: image.imageId.toString(),
          })),
        })),
        pagination: {
          currentPage: page,
          pageSize: limit,
          totalComplaints,
          totalPages: Math.ceil(totalComplaints / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintDetails = async (req, res, next) => {
  try {
    const complaintId = req.params.complaintId;

    if (!/^\d+$/.test(complaintId) || BigInt(complaintId) <= 0n) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await prisma.complaint.findFirst({
      where: {
        complaintId: BigInt(complaintId),
        citizenId: req.user.userId,
      },
      select: {
        complaintId: true,
        trackingNumber: true,
        title: true,
        description: true,
        locationAddress: true,
        latitude: true,
        longitude: true,
        severity: true,
        urgencyScore: true,
        status: true,
        inputType: true,
        originalTranscript: true,
        complainantName: true,
        complainantPhone: true,
        createdAt: true,
        updatedAt: true,
        resolvedAt: true,

        category: {
          select: {
            categoryName: true,
          },
        },

        department: {
          select: {
            departmentName: true,
          },
        },

        images: {
          select: {
            imageId: true,
            imageUrl: true,
            createdAt: true,
          },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        complaint: {
          ...complaint,
          complaintId: complaint.complaintId.toString(),
          latitude: complaint.latitude?.toString() ?? null,
          longitude: complaint.longitude?.toString() ?? null,
          urgencyScore: complaint.urgencyScore?.toString() ?? null,
          images: complaint.images.map((image) => ({
            ...image,
            imageId: image.imageId.toString(),
          })),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getComplaintStatusHistory = async (req, res, next) => {
  try {
    const complaintId = req.params.complaintId;

    if (!/^\d+$/.test(complaintId) || BigInt(complaintId) <= 0n) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    const complaint = await prisma.complaint.findFirst({
      where: {
        complaintId: BigInt(complaintId),
        citizenId: req.user.userId,
      },
      select: {
        complaintId: true,
        statusHistory: {
          orderBy: [{ createdAt: "asc" }, { historyId: "asc" }],
          select: {
            historyId: true,
            previousStatus: true,
            newStatus: true,
            note: true,
            changedBy: true,
            createdAt: true,
            actor: {
              select: {
                fullName: true,
              },
            },
          },
        },
      },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Complaint status history retrieved successfully",
      data: {
        complaintId: complaint.complaintId.toString(),
        history: complaint.statusHistory.map((item) => ({
          ...item,
          historyId: item.historyId.toString(),
          changedBy: item.changedBy?.toString() ?? null,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { complaintId } = req.params;
    const { status, note } = req.body;

    if (!/^\d+$/.test(complaintId) || BigInt(complaintId) <= 0n) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID",
      });
    }

    if (typeof status !== "string") {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    if (note !== undefined && note !== null && typeof note !== "string") {
      return res.status(400).json({
        success: false,
        message: "Note must be a string",
      });
    }

    if (note?.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Note cannot exceed 1000 characters",
      });
    }

    const complaint = await prisma.complaint.findFirst({
      where: {
        complaintId: BigInt(complaintId),
        departmentId: req.user.departmentId,
      },
      select: {
        complaintId: true,
        status: true,
        trackingNumber: true,
      },
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found in your department",
      });
    }

    const currentStatus = complaint.status;

    const allowedStatuses = OFFICER_STATUS_TRANSITIONS[currentStatus] || [];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${currentStatus} to ${status}`,
      });
    }

    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: {
          complaintId: complaint.complaintId,
        },
        data: {
          status,
          updatedAt: new Date(),
          ...(status === "RESOLVED" && {
            resolvedAt: new Date(),
          }),
        },
        select: {
          complaintId: true,
          trackingNumber: true,
          status: true,
          updatedAt: true,
          resolvedAt: true,
        },
      });

      await tx.complaintStatusHistory.create({
        data: {
          complaintId: complaint.complaintId,
          changedBy: req.user.userId,
          previousStatus: currentStatus,
          newStatus: status,
          note: note?.trim() || null,
        },
      });

      return updated;
    });

    return res.status(200).json({
      success: true,
      message: "Complaint status updated successfully",
      data: {
        complaint: {
          ...updatedComplaint,
          complaintId: updatedComplaint.complaintId.toString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
