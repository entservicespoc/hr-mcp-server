# hr-mcp-server

A sample [Model Context Protocol](https://modelcontextprotocol.io/) server that
exposes basic employee CRUD tools over stdio.

## Requirements

- Node.js 20 or newer
- npm

## Run

```sh
npm install
npm run build
npm start
```

The server communicates over standard input/output for use by an MCP client.
Do not print logs to stdout; it is reserved for the MCP protocol.

## Tools

- `list_employees` - list employees, optionally filtered by department
- `get_employee` - get an employee by ID
- `create_employee` - create an employee
- `update_employee` - update an employee
- `delete_employee` - delete an employee

The in-memory store starts with a single synthetic employee using the reserved
`.test` email domain. Changes are lost when the process exits. This is a
demonstration only: it has no authentication or persistence and must not be
connected to real HR data or used in production.
