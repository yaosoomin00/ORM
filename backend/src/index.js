
import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { students } from "./schema.js";

// CORS configuration
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// JSON response helper
function respond(data, status = 200) {
  return Response.json(data, {
    status,
    headers: corsHeaders,
  });
}

export default {
  async fetch(request, env) {
    // Handle CORS preflight request
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const db = drizzle(env.DB);
    const url = new URL(request.url);

    try {
      // GET: Read all students
      if (request.method === "GET") {
        const data = await db.select().from(students);
        return respond(data);
      }

      // POST: Add a student
      if (request.method === "POST") {
        const data = await request.json();

        if (!data.name || !data.email || !data.course) {
          return respond(
            { error: "Name, email and course are required" },
            400
          );
        }

        await db.insert(students).values({
          name: data.name,
          email: data.email,
          course: data.course,
        });

        return respond(
          { message: "Student added successfully" },
          201
        );
      }

      // PUT: Update a student
      if (request.method === "PUT") {
        const id = Number(url.searchParams.get("id"));
        const data = await request.json();

        if (!Number.isInteger(id) || id < 1) {
          return respond(
            { error: "Invalid student ID" },
            400
          );
        }

        if (!data.name || !data.email || !data.course) {
          return respond(
            { error: "All fields are required" },
            400
          );
        }

        const updated = await db
          .update(students)
          .set({
            name: data.name,
            email: data.email,
            course: data.course,
          })
          .where(eq(students.id, id))
          .returning();

        if (updated.length === 0) {
          return respond(
            { error: "Student not found" },
            404
          );
        }

        return respond({
          message: "Student updated successfully",
        });
      }

      // DELETE: Remove a student
      if (request.method === "DELETE") {
        const id = Number(url.searchParams.get("id"));

        if (!Number.isInteger(id) || id < 1) {
          return respond(
            { error: "Invalid student ID" },
            400
          );
        }

        const deleted = await db
          .delete(students)
          .where(eq(students.id, id))
          .returning();

        if (deleted.length === 0) {
          return respond(
            { error: "Student not found" },
            404
          );
        }

        return respond({
          message: "Student deleted successfully",
        });
      }

      return respond(
        { error: "Method not allowed" },
        405
      );
    } catch (error) {
      console.error(error);

      return respond(
        { error: "Internal server error" },
        500
      );
    }
  },
};
