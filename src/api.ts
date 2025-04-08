import axios, { AxiosInstance } from 'axios';

import { User, Group, Repo, Doc, DocVersion } from './types.js';

export class YuqueAPI {
  private client: AxiosInstance;

  constructor(token: string) {
    this.client = axios.create({
      baseURL: 'https://www.yuque.com/api/v2',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'YuqueMCP',
        'X-Auth-Token': token,
      },
    });
  }

  // user
  // Heartbeat check
  async hello(): Promise<string> {
    const response = await this.client.get('/hello');
    return response.data?.data?.message || 'Hello';
  }

  // Get current user information
  async getUser(): Promise<User> {
    const response = await this.client.get('/user');
    return response.data.data;
  }

  // search
  // General search
  async search(
    q: string,
    type?: 'doc' | 'repo' | 'user' | 'group'
  ): Promise<any> {
    const response = await this.client.get('/search', {
      params: {
        q,
        type,
      },
    });
    return response.data.data;
  }

  // group
  // Get user's teams
  async getUserGroups(userId: number | string): Promise<Group[]> {
    const response = await this.client.get(`/users/${userId}/groups`);
    return response.data.data;
  }

  // Get team members
  async getGroupUsers(login: string): Promise<User[]> {
    const response = await this.client.get(`/groups/${login}/users`);
    return response.data.data;
  }

  // Update team member
  async updateGroupUsers(
    login: string,
    userId: number | string,
    role: string
  ): Promise<any> {
    const response = await this.client.put(`/groups/${login}/users/${userId}`, {
      role,
    });
    return response.data.data;
  }

  // Delete team member
  async deleteGroupUser(login: string, userId: number | string): Promise<any> {
    const response = await this.client.delete(
      `/groups/${login}/users/${userId}`
    );
    return response.data.data;
  }

  // doc
  // Get document list of a knowledge base
  async getBookDocsList(
    bookId: number,
    offset: number,
    limit: number,
    optionalProperties: string
  ): Promise<Doc[]> {
    const response = await this.client.get(`/repos/${bookId}/docs`, {
      params: {
        offset: offset,
        limit: limit,
        optional_properties: optionalProperties,
      },
    });
    return response.data.data;
  }

  // Create a document in a knowledge base
  async createBookDoc(
    bookId: number,
    title: string,
    body: string,
    format: 'markdown' | 'lake' = 'markdown',
    isPublic?: number
  ): Promise<Doc> {
    const response = await this.client.post(`/repos/${bookId}/docs`, {
      title,
      format,
      body,
      public: isPublic,
    });
    return response.data.data;
  }

  // Get document details
  async getBookDocDetail(
    bookId: number,
    id: string,
    page: number,
    pageSize: number
  ): Promise<Doc> {
    const response = await this.client.get(`/repos/${bookId}/docs/${id}`, {
      params: {
        page: page,
        page_size: pageSize,
      },
    });
    return response.data.data;
  }

  // Update a document in a knowledge base
  async updateBookDoc(
    bookId: number,
    docId: string,
    title?: string,
    body?: string,
    format?: 'markdown' | 'lake',
    isPublic?: number
  ): Promise<Doc> {
    const response = await this.client.put(`/repos/${bookId}/docs/${docId}`, {
      title,
      format,
      body,
      public: isPublic,
    });
    return response.data.data;
  }

  // Delete a document in a knowledge base
  async deleteBookDoc(bookId: number, docId: string): Promise<any> {
    const response = await this.client.delete(`/repos/${bookId}/docs/${docId}`);
    return response.data.data;
  }

  // Get document list of a knowledge base
  async getGroupDocsList({
    groupId,
    slug,
    offset,
    limit,
    optionalProperties,
  }: {
    groupId: string;
    slug: string;
    offset: number;
    limit: number;
    optionalProperties: string;
  }): Promise<Doc[]> {
    const response = await this.client.get(`/repos/${groupId}/${slug}/docs`, {
      params: {
        offset,
        limit,
        optional_properties: optionalProperties,
      },
    });
    return response.data.data;
  }

  // Create team document
  async createGroupDoc(
    groupId: string,
    slug: string,
    title: string,
    body: string,
    format: 'markdown' | 'lake' = 'markdown',
    isPublic?: number
  ): Promise<Doc> {
    const response = await this.client.post(`/repos/${groupId}/${slug}/docs`, {
      title,
      format,
      body,
      public: isPublic,
    });
    return response.data.data;
  }

  // Get document details
  async getGroupDocDetail({
    groupId,
    slug,
    id,
    page,
    pageSize,
  }: {
    groupId: string;
    slug: string;
    id: string;
    page: number;
    pageSize: number;
  }): Promise<Doc> {
    const response = await this.client.get(
      `/repos/${groupId}/${slug}/docs/${id}`,
      {
        params: {
          page,
          page_size: pageSize,
        },
      }
    );
    return response.data.data;
  }

  // Update team document
  async updateGroupDoc(
    groupId: string,
    slug: string,
    docId: string,
    title?: string,
    body?: string,
    format?: 'markdown' | 'lake',
    isPublic?: number
  ): Promise<Doc> {
    const response = await this.client.put(
      `/repos/${groupId}/${slug}/docs/${docId}`,
      {
        title,
        format,
        body,
        public: isPublic,
      }
    );
    return response.data.data;
  }

  // Delete team document
  async deleteGroupDoc(
    groupId: string,
    slug: string,
    docId: string
  ): Promise<any> {
    const response = await this.client.delete(
      `/repos/${groupId}/${slug}/docs/${docId}`
    );
    return response.data.data;
  }

  // Get document version history
  async getDocVersions(docId: number | string): Promise<DocVersion[]> {
    const response = await this.client.get('/doc_versions', {
      params: { doc_id: docId },
    });
    return response.data.data;
  }

  // Get document version details
  async getDocVersionDetail(versionId: number): Promise<DocVersion> {
    const response = await this.client.get(`/doc_versions/${versionId}`);
    return response.data.data;
  }

  // Get knowledge base details
  async getRepoDetail(repoId: number | string): Promise<Repo> {
    const response = await this.client.get(`/repos/${repoId}`);
    return response.data.data;
  }

  // Get team statistics
  async getGroupStats(login: string): Promise<any> {
    const response = await this.client.get(`/groups/${login}/statistics`);
    return response.data.data;
  }

  // Get user's knowledge bases
  async getUserRepos(userId: number | string): Promise<Repo[]> {
    const response = await this.client.get(`/users/${userId}/repos`);
    return response.data.data;
  }

  // Get team's knowledge bases
  async getGroupRepos(groupId: number | string): Promise<Repo[]> {
    const response = await this.client.get(`/groups/${groupId}/repos`);
    return response.data.data;
  }

  // Create knowledge base
  async createRepo(
    type: 'Book' | 'Design' | 'Column',
    name: string,
    slug: string,
    description?: string,
    isPublic?: number,
    userId?: number | string,
    groupId?: number | string
  ): Promise<Repo> {
    const data: any = {
      type,
      name,
      slug,
      description,
      public: isPublic,
    };

    let url = '/repos';
    if (groupId) {
      url = `/groups/${groupId}/repos`;
    }

    const response = await this.client.post(url, data);
    return response.data.data;
  }

  // Update knowledge base
  async updateRepo({
    repoId,
    name,
    slug,
    description,
    isPublic,
  }: {
    repoId: number | string;
    name?: string;
    slug?: string;
    description?: string;
    isPublic?: number;
  }): Promise<Repo> {
    const response = await this.client.put(`/repos/${repoId}`, {
      name,
      slug,
      description,
      public: isPublic,
    });
    return response.data.data;
  }

  // Delete knowledge base
  async deleteRepo(repoId: number | string): Promise<any> {
    const response = await this.client.delete(`/repos/${repoId}`);
    return response.data.data;
  }

  // Get table of contents (TOC) for a knowledge base
  async getBookToc(bookId: number): Promise<any> {
    const response = await this.client.get(`/repos/${bookId}/toc`);
    return response.data.data;
  }

  // Update table of contents (TOC) for a knowledge base
  async updateBookToc(bookId: number, toc: any): Promise<any> {
    const response = await this.client.put(`/repos/${bookId}/toc`, toc);
    return response.data.data;
  }

  // Get table of contents (TOC) for a team knowledge base
  async getGroupBookToc(groupLogin: string, bookSlug: string): Promise<any> {
    const response = await this.client.get(
      `/repos/${groupLogin}/${bookSlug}/toc`
    );
    return response.data.data;
  }

  // Update table of contents (TOC) for a team knowledge base
  async updateGroupBookToc(
    groupLogin: string,
    bookSlug: string,
    toc: any
  ): Promise<any> {
    const response = await this.client.put(
      `/repos/${groupLogin}/${bookSlug}/toc`,
      toc
    );
    return response.data.data;
  }
}
