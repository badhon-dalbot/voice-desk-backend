import prisma from "../config/prisma.js";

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

    if (categoryId !== undefined && categoryId !== null) {
      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID",
        });
      }

      const category = await prisma.category.findUnique({
        where: {
          categoryId,
        },
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          message: "Category not found",
        });
      }

      parsedCategoryId = categoryId;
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

    if (
      (latitude !== undefined &&
        latitude !== null &&
        (typeof latitude !== "number" ||
          !Number.isFinite(latitude) ||
          latitude < -90 ||
          latitude > 90)) ||
      (longitude !== undefined &&
        longitude !== null &&
        (typeof longitude !== "number" ||
          !Number.isFinite(longitude) ||
          longitude < -180 ||
          longitude > 180))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid latitude or longitude",
      });
    }

    const trackingNumber = `VD-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;

    // 5. Create complaint
    const complaint = await prisma.complaint.create({
      data: {
        trackingNumber,
        citizenId: req.user.userId,
        submittedBy: req.user.userId,
        title: title.trim(),
        description: description.trim(),
        categoryId: parsedCategoryId,
        locationAddress: locationAddress?.trim() || null,
        latitude,
        longitude,
        inputType: "TEXT",
        status: "SUBMITTED",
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
