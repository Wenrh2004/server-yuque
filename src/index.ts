import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

import { YuqueAPI } from './api.js';

// Get API Token from environment variables or use a default value
const API_TOKEN = process.env.YUQUE_API_TOKEN || '';

// Create Yuque API client instance
const yuqueApi = new YuqueAPI(API_TOKEN);

// Create MCP server instance
const server = new McpServer({
  name: 'yuque',
  version: '1.0.0',
  capabilities: {
    resources: {},
    tools: {},
  },
});

// Register health check tool
server.tool('hello', 'Check if Yuque API is working properly', {}, async () => {
  try {
    const message = await yuqueApi.hello();
    return {
      content: [
        {
          type: 'text',
          text: `Yuque API is working properly: ${message}`,
        },
      ],
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Yuque API connection failed: ${(error as Error).message}`,
        },
      ],
    };
  }
});

// Register get current user info tool
server.tool(
  'get-current-user',
  'Get detailed information of the current authorized user',
  {},
  async () => {
    try {
      const user = await yuqueApi.getUser();
      return {
        content: [
          {
            type: 'text',
            text: `User information:\nUsername: ${user.name}\nLogin name: ${user.login}\nDescription: ${user.description || 'None'}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get user information: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register search tool
server.tool(
  'search',
  'Search for documents, knowledge bases, users or teams',
  {
    query: z.string().describe('Search keyword'),
    type: z
      .enum(['doc', 'repo', 'user', 'group'])
      .optional()
      .describe('Search type, options: doc/repo/user/group'),
  },
  async ({ query, type }) => {
    try {
      const results = await yuqueApi.search(query, type as any);
      if (!results || results.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `No ${type ? type : ''} results found for "${query}"`,
            },
          ],
        };
      }

      const formattedResults = results
        .map((item: any, index: number) => {
          return `${index + 1}. ${item.title || item.name} (ID: ${item.id})`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `Search results for "${query}":\n${formattedResults}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Search failed: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get user teams tool
server.tool(
  'get-user-groups',
  'Get list of teams the user has joined',
  {
    userId: z.string().describe('User ID or login name'),
  },
  async ({ userId }) => {
    try {
      const groups = await yuqueApi.getUserGroups(userId);

      if (!groups || groups.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `User ${userId} has not joined any teams`,
            },
          ],
        };
      }

      const formattedGroups = groups
        .map((group, index) => {
          return `${index + 1}. ${group.name} (${group.login})`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `User's team list:\n${formattedGroups}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get teams: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register getBookDocList tool
server.tool(
  'get-book-docs-list',
  'Get document list of a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    offset: z.number().optional().describe('Pagination offset'),
    limit: z.number().optional().describe('Number of documents to fetch'),
    optionalProperties: z
      .string()
      .optional()
      .describe('Optional properties to include'),
  },
  async ({ bookId, offset = 0, limit = 10, optionalProperties = '' }) => {
    try {
      const docs = await yuqueApi.getBookDocsList(
        bookId,
        offset,
        limit,
        optionalProperties
      );
      return {
        content: [
          {
            type: 'text',
            text: `Document list:\n${JSON.stringify(docs, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to fetch document list: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register getBookDocDetail tool
server.tool(
  'get-book-doc-detail',
  'Get detailed information of a document in a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    docId: z.string().describe('Document ID'),
    page: z.number().optional().describe('Page number for pagination'),
    pageSize: z.number().optional().describe('Number of items per page'),
  },
  async ({ bookId, docId, page = 1, pageSize = 10 }) => {
    try {
      const doc = await yuqueApi.getBookDocDetail(
        bookId,
        docId,
        page,
        pageSize
      );
      return {
        content: [
          {
            type: 'text',
            text: `Document details:\n${JSON.stringify(doc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to fetch document details: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get user's repositories tool
server.tool(
  'get-user-repos',
  'Get list of knowledge bases created by a user',
  {
    userId: z.string().describe('User ID or login name'),
  },
  async ({ userId }) => {
    try {
      const repos = await yuqueApi.getUserRepos(userId);

      if (!repos || repos.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `User ${userId} has not created any knowledge bases`,
            },
          ],
        };
      }

      const formattedRepos = repos
        .map((repo, index) => {
          return `${index + 1}. ${repo.name} (ID: ${repo.id}, Slug: ${repo.slug})`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `User's knowledge base list:\n${formattedRepos}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get knowledge bases: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get team's repositories tool
server.tool(
  'get-group-repos',
  'Get list of knowledge bases created by a team',
  {
    groupId: z.string().describe('Team ID or login name'),
  },
  async ({ groupId }) => {
    try {
      const repos = await yuqueApi.getGroupRepos(groupId);

      if (!repos || repos.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `Team ${groupId} has not created any knowledge bases`,
            },
          ],
        };
      }

      const formattedRepos = repos
        .map((repo, index) => {
          return `${index + 1}. ${repo.name} (ID: ${repo.id}, Slug: ${repo.slug})`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `Team's knowledge base list:\n${formattedRepos}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get knowledge bases: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register create knowledge base tool
server.tool(
  'create-repo',
  'Create a new knowledge base',
  {
    type: z.enum(['Book', 'Design', 'Column']).describe('Knowledge base type'),
    name: z.string().describe('Knowledge base name'),
    slug: z.string().describe('Knowledge base slug'),
    description: z.string().optional().describe('Knowledge base description'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
    groupId: z
      .string()
      .optional()
      .describe('Team ID to create the knowledge base in'),
  },
  async ({ type, name, slug, description, isPublic, groupId }) => {
    try {
      const repo = await yuqueApi.createRepo(
        type,
        name,
        slug,
        description,
        isPublic,
        undefined,
        groupId
      );

      return {
        content: [
          {
            type: 'text',
            text: `Knowledge base created successfully!\nName: ${repo.name}\nID: ${repo.id}\nSlug: ${repo.slug}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to create knowledge base: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update knowledge base tool
server.tool(
  'update-repo',
  'Update a knowledge base',
  {
    repoId: z.string().describe('Knowledge base ID'),
    name: z.string().optional().describe('Knowledge base name'),
    slug: z.string().optional().describe('Knowledge base slug'),
    description: z.string().optional().describe('Knowledge base description'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
  },
  async ({ repoId, name, slug, description, isPublic }) => {
    try {
      const repo = await yuqueApi.updateRepo({
        repoId,
        name,
        slug,
        description,
        isPublic,
      });

      return {
        content: [
          {
            type: 'text',
            text: `Knowledge base updated successfully!\nName: ${repo.name}\nID: ${repo.id}\nSlug: ${repo.slug}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update knowledge base: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register delete knowledge base tool
server.tool(
  'delete-repo',
  'Delete a knowledge base',
  {
    repoId: z.string().describe('Knowledge base ID'),
  },
  async ({ repoId }) => {
    try {
      await yuqueApi.deleteRepo(repoId);

      return {
        content: [
          {
            type: 'text',
            text: `Successfully deleted knowledge base (ID: ${repoId})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to delete knowledge base: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update team member tool
server.tool(
  'update-group-user',
  'Update a team member role',
  {
    login: z.string().describe('Team login name'),
    userId: z.string().describe('User ID or login name to update'),
    role: z
      .enum(['owner', 'member', 'editor', 'reader'])
      .describe('New role for the user'),
  },
  async ({ login, userId, role }) => {
    try {
      await yuqueApi.updateGroupUsers(login, userId, role);
      return {
        content: [
          {
            type: 'text',
            text: `Successfully updated user role (Team: ${login}, User: ${userId}, New role: ${role})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update team member: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register delete team member tool
server.tool(
  'delete-group-user',
  'Remove a member from a team',
  {
    login: z.string().describe('Team login name'),
    userId: z.string().describe('User ID or login name to remove'),
  },
  async ({ login, userId }) => {
    try {
      await yuqueApi.deleteGroupUser(login, userId);
      return {
        content: [
          {
            type: 'text',
            text: `Successfully removed user from team (Team: ${login}, User: ${userId})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to remove team member: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register create knowledge base document tool
server.tool(
  'create-book-doc',
  'Create a new document in a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    title: z.string().describe('Document title'),
    body: z.string().describe('Document content, supports Markdown'),
    format: z
      .enum(['markdown', 'lake'])
      .default('markdown')
      .describe('Document format, default is markdown'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
  },
  async ({ bookId, title, body, format, isPublic }) => {
    try {
      const doc = await yuqueApi.createBookDoc(
        bookId,
        title,
        body,
        format as any,
        isPublic
      );
      return {
        content: [
          {
            type: 'text',
            text: `Document created successfully!\nTitle: ${doc.title}\nID: ${doc.id}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to create document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update knowledge base document tool
server.tool(
  'update-book-doc',
  'Update a document in a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    docId: z.string().describe('Document ID or Slug'),
    title: z.string().optional().describe('Document title, optional'),
    body: z
      .string()
      .optional()
      .describe('Document content, optional, supports Markdown'),
    format: z.enum(['markdown', 'lake']).optional().describe('Document format'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
  },
  async ({ bookId, docId, title, body, format, isPublic }) => {
    try {
      const doc = await yuqueApi.updateBookDoc(
        bookId,
        docId,
        title,
        body,
        format as any,
        isPublic
      );
      return {
        content: [
          {
            type: 'text',
            text: `Document updated successfully!\nTitle: ${doc.title}\nID: ${doc.id}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register delete knowledge base document tool
server.tool(
  'delete-book-doc',
  'Delete a document from a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    docId: z.string().describe('Document ID or Slug'),
  },
  async ({ bookId, docId }) => {
    try {
      await yuqueApi.deleteBookDoc(bookId, docId);
      return {
        content: [
          {
            type: 'text',
            text: `Successfully deleted document (Knowledge base ID: ${bookId}, Document ID: ${docId})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to delete document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get table of contents (TOC) tool
server.tool(
  'get-book-toc',
  'Get table of contents (TOC) for a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
  },
  async ({ bookId }) => {
    try {
      const toc = await yuqueApi.getBookToc(bookId);
      return {
        content: [
          {
            type: 'text',
            text: `Table of contents:\n${JSON.stringify(toc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get table of contents: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update table of contents (TOC) tool
server.tool(
  'update-book-toc',
  'Update table of contents (TOC) for a knowledge base',
  {
    bookId: z.number().describe('Knowledge base ID'),
    toc: z.any().describe('New table of contents data'),
  },
  async ({ bookId, toc }) => {
    try {
      const updatedToc = await yuqueApi.updateBookToc(bookId, toc);
      return {
        content: [
          {
            type: 'text',
            text: `Table of contents updated successfully:\n${JSON.stringify(updatedToc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update table of contents: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get team table of contents (TOC) tool
server.tool(
  'get-group-book-toc',
  'Get table of contents (TOC) for a team knowledge base',
  {
    groupLogin: z.string().describe('Team login name'),
    bookSlug: z.string().describe('Knowledge base slug'),
  },
  async ({ groupLogin, bookSlug }) => {
    try {
      const toc = await yuqueApi.getGroupBookToc(groupLogin, bookSlug);
      return {
        content: [
          {
            type: 'text',
            text: `Table of contents:\n${JSON.stringify(toc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get table of contents: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update team table of contents (TOC) tool
server.tool(
  'update-group-book-toc',
  'Update table of contents (TOC) for a team knowledge base',
  {
    groupLogin: z.string().describe('Team login name'),
    bookSlug: z.string().describe('Knowledge base slug'),
    toc: z.any().describe('New table of contents data'),
  },
  async ({ groupLogin, bookSlug, toc }) => {
    try {
      const updatedToc = await yuqueApi.updateGroupBookToc(
        groupLogin,
        bookSlug,
        toc
      );
      return {
        content: [
          {
            type: 'text',
            text: `Table of contents updated successfully:\n${JSON.stringify(updatedToc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update table of contents: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get team members tool
server.tool(
  'get-group-users',
  'Get list of members in a team',
  {
    login: z.string().describe('Team login name'),
  },
  async ({ login }) => {
    try {
      const users = await yuqueApi.getGroupUsers(login);

      if (!users || users.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `Team ${login} has no members`,
            },
          ],
        };
      }

      const formattedUsers = users
        .map((user, index) => {
          return `${index + 1}. ${user.name} (${user.login})`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `Team members list:\n${formattedUsers}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get team members: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get group documents list tool
server.tool(
  'get-group-docs-list',
  'Get document list of a team knowledge base',
  {
    groupId: z.string().describe('Team ID or login name'),
    slug: z.string().describe('Knowledge base slug'),
    offset: z.number().optional().describe('Pagination offset'),
    limit: z.number().optional().describe('Number of documents to fetch'),
    optionalProperties: z
      .string()
      .optional()
      .describe('Optional properties to include'),
  },
  async ({
    groupId,
    slug,
    offset = 0,
    limit = 10,
    optionalProperties = '',
  }) => {
    try {
      const docs = await yuqueApi.getGroupDocsList({
        groupId,
        slug,
        offset,
        limit,
        optionalProperties,
      });
      return {
        content: [
          {
            type: 'text',
            text: `Team document list:\n${JSON.stringify(docs, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to fetch team document list: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register create group document tool
server.tool(
  'create-group-doc',
  'Create a new document in a team knowledge base',
  {
    groupId: z.string().describe('Team ID or login name'),
    slug: z.string().describe('Knowledge base slug'),
    title: z.string().describe('Document title'),
    body: z.string().describe('Document content, supports Markdown'),
    format: z
      .enum(['markdown', 'lake'])
      .default('markdown')
      .describe('Document format, default is markdown'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
  },
  async ({ groupId, slug, title, body, format, isPublic }) => {
    try {
      const doc = await yuqueApi.createGroupDoc(
        groupId,
        slug,
        title,
        body,
        format as any,
        isPublic
      );
      return {
        content: [
          {
            type: 'text',
            text: `Team document created successfully!\nTitle: ${doc.title}\nID: ${doc.id}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to create team document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get group document detail tool
server.tool(
  'get-group-doc-detail',
  'Get detailed information of a document in a team knowledge base',
  {
    groupId: z.string().describe('Team ID or login name'),
    slug: z.string().describe('Knowledge base slug'),
    id: z.string().describe('Document ID'),
    page: z.number().optional().describe('Page number for pagination'),
    pageSize: z.number().optional().describe('Number of items per page'),
  },
  async ({ groupId, slug, id, page = 1, pageSize = 10 }) => {
    try {
      const doc = await yuqueApi.getGroupDocDetail({
        groupId,
        slug,
        id,
        page,
        pageSize,
      });
      return {
        content: [
          {
            type: 'text',
            text: `Team document details:\n${JSON.stringify(doc, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to fetch team document details: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register update group document tool
server.tool(
  'update-group-doc',
  'Update a document in a team knowledge base',
  {
    groupId: z.string().describe('Team ID or login name'),
    slug: z.string().describe('Knowledge base slug'),
    docId: z.string().describe('Document ID or Slug'),
    title: z.string().optional().describe('Document title, optional'),
    body: z
      .string()
      .optional()
      .describe('Document content, optional, supports Markdown'),
    format: z.enum(['markdown', 'lake']).optional().describe('Document format'),
    isPublic: z
      .number()
      .optional()
      .describe('Whether public, 1 for public, 0 for private'),
  },
  async ({ groupId, slug, docId, title, body, format, isPublic }) => {
    try {
      const doc = await yuqueApi.updateGroupDoc(
        groupId,
        slug,
        docId,
        title,
        body,
        format as any,
        isPublic
      );
      return {
        content: [
          {
            type: 'text',
            text: `Team document updated successfully!\nTitle: ${doc.title}\nID: ${doc.id}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to update team document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register delete group document tool
server.tool(
  'delete-group-doc',
  'Delete a document from a team knowledge base',
  {
    groupId: z.string().describe('Team ID or login name'),
    slug: z.string().describe('Knowledge base slug'),
    docId: z.string().describe('Document ID or Slug'),
  },
  async ({ groupId, slug, docId }) => {
    try {
      await yuqueApi.deleteGroupDoc(groupId, slug, docId);
      return {
        content: [
          {
            type: 'text',
            text: `Successfully deleted team document (Team: ${groupId}, Knowledge base: ${slug}, Document ID: ${docId})`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to delete team document: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get document version history tool
server.tool(
  'get-doc-versions',
  'Get document version history',
  {
    docId: z.string().describe('Document ID'),
  },
  async ({ docId }) => {
    try {
      const versions = await yuqueApi.getDocVersions(docId);

      if (!versions || versions.length === 0) {
        return {
          content: [
            {
              type: 'text',
              text: `No version history found for document ID: ${docId}`,
            },
          ],
        };
      }

      const formattedVersions = versions
        .map((version, index) => {
          return `${index + 1}. Version ID: ${version.id}, Created at: ${version.created_at}, Action: ${version.action}`;
        })
        .join('\n');

      return {
        content: [
          {
            type: 'text',
            text: `Document version history:\n${formattedVersions}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get document version history: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get document version detail tool
server.tool(
  'get-doc-version-detail',
  'Get document version details',
  {
    versionId: z.number().describe('Version ID'),
  },
  async ({ versionId }) => {
    try {
      const version = await yuqueApi.getDocVersionDetail(versionId);
      return {
        content: [
          {
            type: 'text',
            text: `Document version details:\n${JSON.stringify(version, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get document version details: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get repository/knowledge base detail tool
server.tool(
  'get-repo-detail',
  'Get detailed information about a knowledge base',
  {
    repoId: z.string().describe('Knowledge base ID'),
  },
  async ({ repoId }) => {
    try {
      const repo = await yuqueApi.getRepoDetail(repoId);
      return {
        content: [
          {
            type: 'text',
            text: `Knowledge base details:\nName: ${repo.name}\nType: ${repo.type}\nSlug: ${repo.slug}\nDescription: ${repo.description || 'No description'}\nCreated at: ${repo.created_at}\nPublic: ${repo.public === 1 ? 'Yes' : 'No'}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get knowledge base details: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Register get team statistics tool
server.tool(
  'get-group-stats',
  'Get statistics of a team',
  {
    login: z.string().describe('Team login name'),
  },
  async ({ login }) => {
    try {
      const stats = await yuqueApi.getGroupStats(login);
      return {
        content: [
          {
            type: 'text',
            text: `Team statistics:\n${JSON.stringify(stats, null, 2)}`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Failed to get team statistics: ${(error as Error).message}`,
          },
        ],
      };
    }
  }
);

// Start MCP server
async function main() {
  try {
    // Check if API Token exists
    if (!API_TOKEN) {
      console.error(
        'Warning: YUQUE_API_TOKEN environment variable not set, some features may not work'
      );
    }

    // Use standard input/output as transport method
    const transport = new StdioServerTransport();

    // Connect the server
    await server.connect(transport);
    console.error('Yuque MCP server started (using stdio transport)');
  } catch (error) {
    console.error('Failed to start MCP server:', error);
    process.exit(1);
  }
}

// Run the main function
main().catch(console.error);
