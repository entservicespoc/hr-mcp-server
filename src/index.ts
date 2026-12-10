import { randomUUID } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

type Employee = {
  id: string;
  name: string;
  email: string;
  department: string;
  title: string;
};

const employees = new Map<string, Employee>([
  [
    "employee-001",
    {
      id: "employee-001",
      name: "Jordan Lee",
      email: "jordan.lee@example.test",
      department: "Engineering",
      title: "Software Engineer",
    },
  ],
]);

const server = new McpServer({
  name: "hr-mcp-server",
  version: "1.0.0",
});

function success(value: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
  };
}

function failure(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

server.registerTool(
  "list_employees",
  {
    description: "List sample employees, optionally filtered by department.",
    inputSchema: {
      department: z.string().optional(),
    },
  },
  async ({ department }) => {
    const result = [...employees.values()].filter(
      (employee) =>
        !department ||
        employee.department.toLowerCase() === department.toLowerCase(),
    );
    return success(result);
  },
);

server.registerTool(
  "get_employee",
  {
    description: "Get one employee by ID.",
    inputSchema: {
      id: z.string().min(1),
    },
  },
  async ({ id }) => {
    const employee = employees.get(id);
    return employee ? success(employee) : failure(`Employee not found: ${id}`);
  },
);

server.registerTool(
  "create_employee",
  {
    description: "Create a sample employee record.",
    inputSchema: {
      name: z.string().min(1),
      email: z.string().email(),
      department: z.string().min(1),
      title: z.string().min(1),
    },
  },
  async (input) => {
    const duplicateEmail = [...employees.values()].some(
      (employee) => employee.email.toLowerCase() === input.email.toLowerCase(),
    );
    if (duplicateEmail) {
      return failure(`An employee with email ${input.email} already exists.`);
    }

    const employee: Employee = { id: randomUUID(), ...input };
    employees.set(employee.id, employee);
    return success(employee);
  },
);

server.registerTool(
  "update_employee",
  {
    description: "Update fields on an existing employee.",
    inputSchema: {
      id: z.string().min(1),
      name: z.string().min(1).optional(),
      email: z.string().email().optional(),
      department: z.string().min(1).optional(),
      title: z.string().min(1).optional(),
    },
  },
  async ({ id, ...updates }) => {
    const employee = employees.get(id);
    if (!employee) {
      return failure(`Employee not found: ${id}`);
    }

    if (updates.email) {
      const duplicateEmail = [...employees.values()].some(
        (candidate) =>
          candidate.id !== id &&
          candidate.email.toLowerCase() === updates.email?.toLowerCase(),
      );
      if (duplicateEmail) {
        return failure(`An employee with email ${updates.email} already exists.`);
      }
    }

    const updated: Employee = {
      ...employee,
      name: updates.name ?? employee.name,
      email: updates.email ?? employee.email,
      department: updates.department ?? employee.department,
      title: updates.title ?? employee.title,
    };
    employees.set(id, updated);
    return success(updated);
  },
);

server.registerTool(
  "delete_employee",
  {
    description: "Delete an employee by ID.",
    inputSchema: {
      id: z.string().min(1),
    },
  },
  async ({ id }) => {
    if (!employees.delete(id)) {
      return failure(`Employee not found: ${id}`);
    }
    return success({ id, deleted: true });
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
