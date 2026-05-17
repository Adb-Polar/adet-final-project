import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import type { UserRole } from "@prisma/client";
import prisma from "@/lib/prisma";

const VALID_ROLES: UserRole[] = ["student", "tutor"];

export async function POST(request: Request) {
  try {
    const { full_name, email, password, role } = await request.json();

    if (!full_name || !email || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    const userRole: UserRole = VALID_ROLES.includes(role) ? role : "student";

    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.users.create({
      data: {
        full_name,
        email,
        password: hashedPassword,
        role: userRole,
      },
    });

    if (newUser.role === "tutor") {
      await prisma.tutor_profiles.create({
        data: { user_id: newUser.id },
      });
    } else if (newUser.role === "student") {
      await prisma.student_profiles.create({
        data: { user_id: newUser.id },
      });
    }

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: newUser.id,
          full_name: newUser.full_name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
