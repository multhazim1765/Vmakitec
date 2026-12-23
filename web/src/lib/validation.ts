import { z } from "zod";

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(191),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30)
    .regex(/^[+\d\s\-()]+$/, "Phone number contains invalid characters."),
  companyName: z.string().trim().max(150).optional().or(z.literal("")),
  service: z.string().trim().min(2, "Please select a required service.").max(120),
  budget: z.string().trim().max(120).optional().or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(15, "Please share at least a brief description of your project.")
    .max(4000),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().or(z.literal("")),
});

export const bookingRequestSchema = z.object({
  serviceId: z.string().trim().min(1).max(60),
  tierIndex: z.number().int().min(-1).max(2),
  quantity: z.number().int().min(0).max(50).default(0),
  extraIndices: z.array(z.number().int().min(0).max(20)).max(20).default([]),
  alsoIncludeIds: z.array(z.string().trim().max(60)).max(15).default([]),
  expectedTotal: z.number().int().nonnegative().nullable().optional(),
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(191),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(30)
    .regex(/^[+\d\s\-()]+$/, "Phone number contains invalid characters."),
  companyName: z.string().trim().max(150).optional().or(z.literal("")),
  budget: z.string().trim().max(120).optional().or(z.literal("")),
  deadline: z.string().trim().max(120).optional().or(z.literal("")),
  preferredConsultationAt: z.string().trim().max(40).optional().or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(10, "Please share a brief description of your project.")
    .max(4000),
  // Honeypot anti-spam field
  website: z.string().max(0).optional().or(z.literal("")),
});

export const feedbackSchema = z.object({
  clientName: z.string().trim().min(2, "Please enter your name.").max(120),
  role: z.string().trim().max(120).optional().or(z.literal("")),
  companyName: z.string().trim().max(150).optional().or(z.literal("")),
  projectName: z.string().trim().max(150).optional().or(z.literal("")),
  feedback: z.string().trim().min(20, "Please share at least 20 characters of feedback.").max(2000),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["new", "contacted", "qualified", "proposal", "won", "lost"]).optional(),
  assignedTo: z.string().trim().max(64).nullable().optional(),
});

export const convertLeadSchema = z.object({
  leadId: z.number().int().positive(),
  projectName: z.string().trim().min(2).max(191).optional(),
  managerId: z.string().trim().max(64).optional(),
});

export const taskCreateSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  assignedTo: z.string().trim().max(64).optional().or(z.literal("")),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  dueDate: z.string().optional().or(z.literal("")),
});

export const dailyUpdateSchema = z.object({
  projectId: z.number().int().positive(),
  title: z.string().trim().min(2).max(191),
  body: z.string().trim().min(10).max(4000),
  workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const invitationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  role: z.enum(["owner", "project_manager", "employee", "client"]),
  clientId: z.number().int().positive().nullable().optional(),
});

export type Role = "owner" | "project_manager" | "employee" | "client";

export const ROLE_HIERARCHY: Record<Role, number> = {
  owner: 4,
  project_manager: 3,
  employee: 2,
  client: 1,
};

export function hasRole(userRole: string | undefined, allowed: Role[]): boolean {
  if (!userRole) return false;
  return allowed.includes(userRole as Role);
}
