type Service = typeof import("./index");

// Loaded fresh for each test, because the module keeps its last request.
let getProjects: Service["getProjects"];
let getProfile: Service["getProfile"];
let getArticles: Service["getArticles"];

const mockFetchRows = jest.fn();

jest.mock("@/util", () => ({
  ...jest.requireActual("@/util/slugify"),
  fetchRows: (path: string) => mockFetchRows(path),
}));

const projectRow = {
  id: 1,
  title: "Nectar",
  banner_url: "https://example.com/banner.png",
  images: ["a.png", "b.png"],
  long_description: "A dating app",
  tools_technologies: ["React Native"],
  non_technical_contributions: ["Onboarding"],
  techical_contributions: ["Architecture"],
  aproach: null,
  created_at: "2026-01-01",
  github: null,
  personal: false,
  short_description: null,
  slug: "nectar",
  role: "Senior Mobile Engineer",
  period: "2025 – present",
  highlight: "Shipped to 100k users",
  app_store_url: "https://apps.apple.com/app/id1",
  play_store_url: null,
  website_url: null,
  banner_alt: "Nectar logo",
  project_domains: [{ domains: { id: 1, title: "dating", icon: "heart" } }],
};

const sparseProjectRow = {
  id: 2,
  title: null,
  banner_url: null,
  images: null,
  long_description: null,
  tools_technologies: null,
  non_technical_contributions: null,
  techical_contributions: null,
  aproach: null,
  created_at: "2026-01-01",
  github: null,
  personal: false,
  short_description: null,
  slug: null,
  role: null,
  period: null,
  highlight: null,
  app_store_url: null,
  play_store_url: null,
  website_url: null,
  banner_alt: null,
  project_domains: [],
};

beforeEach(() => {
  jest.resetModules();
  ({ getProjects, getProfile, getArticles } = jest.requireActual<Service>("./index"));
  jest.clearAllMocks();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("getProjects", () => {
  it("flattens project_domains into domains and maps nullable columns to fallbacks", async () => {
    mockFetchRows.mockResolvedValue([projectRow, sparseProjectRow]);

    const result = await getProjects();

    expect(mockFetchRows).toHaveBeenCalledWith(
      "projects?select=*,project_domains(domains(id,title,icon))&order=created_at.desc",
    );

    expect(result).toEqual([
      {
        id: 1,
        slug: "nectar",
        title: "Nectar",
        role: "Senior Mobile Engineer",
        period: "2025 – present",
        highlight: "Shipped to 100k users",
        banner_url: "https://example.com/banner.png",
        banner_alt: "Nectar logo",
        images: ["a.png", "b.png"],
        short_description: "",
        long_description: "A dating app",
        tools_technologies: ["React Native"],
        non_technical_contributions: ["Onboarding"],
        technical_contributions: ["Architecture"],
        github: "",
        app_store_url: "https://apps.apple.com/app/id1",
        play_store_url: "",
        website_url: "",
        personal: false,
        domains: [{ id: 1, title: "dating", icon: "heart" }],
      },
      {
        id: 2,
        slug: "",
        title: "",
        role: "",
        period: "",
        highlight: "",
        banner_url: "",
        banner_alt: "",
        images: [],
        short_description: "",
        long_description: "",
        tools_technologies: [],
        non_technical_contributions: [],
        technical_contributions: [],
        github: "",
        app_store_url: "",
        play_store_url: "",
        website_url: "",
        personal: false,
        domains: [],
      },
    ]);
  });

  it("derives a slug from the title when none is stored", async () => {
    mockFetchRows.mockResolvedValue([{ ...sparseProjectRow, title: "AQ Shop" }]);

    const [project] = await getProjects();

    expect(project.slug).toBe("aq-shop");
  });

  it("returns an empty list when there are no rows", async () => {
    mockFetchRows.mockResolvedValue([]);

    await expect(getProjects()).resolves.toEqual([]);
  });

  it("shares one request between screens", async () => {
    mockFetchRows.mockResolvedValue([projectRow]);

    const [first, second] = await Promise.all([getProjects(), getProjects()]);
    await getProjects();

    expect(second).toBe(first);
    expect(mockFetchRows).toHaveBeenCalledTimes(1);
  });

  it("tries again after a failed request", async () => {
    mockFetchRows.mockRejectedValueOnce(new Error("offline"));
    await expect(getProjects()).rejects.toThrow();

    mockFetchRows.mockResolvedValue([projectRow]);
    await expect(getProjects()).resolves.toHaveLength(1);
  });

  it("logs and throws a friendly message when the request fails", async () => {
    mockFetchRows.mockRejectedValue(new Error("GET projects failed: 500"));

    await expect(getProjects()).rejects.toThrow(
      "There was an issue with fetching the projects, please try again later!",
    );
    expect(console.error).toHaveBeenCalled();
  });
});

describe("getProfile", () => {
  const profileRow = {
    id: 1,
    name: "Arber",
    about_me: "Hi",
    intro: "Hello",
    email: "a@example.com",
    github: "https://github.com/arberhh",
    linkedin: "https://linkedin.com/in/arberhh",
    profile_picture: "https://example.com/pic.png",
    main_techs: ["React Native"],
    headline: "Senior Mobile Engineer",
    cv_url: null,
    created_at: "2026-01-01",
  };

  it("returns the profile row as-is", async () => {
    mockFetchRows.mockResolvedValue([profileRow]);

    await expect(getProfile()).resolves.toEqual(profileRow);
  });

  it("logs and throws a friendly message when the request fails", async () => {
    mockFetchRows.mockRejectedValue(new Error("GET profile failed: 500"));

    await expect(getProfile()).rejects.toThrow(
      "There was an issue with fetching the developer profile, please try again later!",
    );
    expect(console.error).toHaveBeenCalled();
  });

  it("throws a friendly message when there is no profile row", async () => {
    mockFetchRows.mockResolvedValue([]);

    await expect(getProfile()).rejects.toThrow(
      "There was an issue with fetching the developer profile, please try again later!",
    );
  });
});

describe("getArticles", () => {
  const articleRow = {
    id: 1,
    title: "Upgrading to Expo 55",
    description: "Moving an app to the New Architecture.",
    url: "https://x.com/arber/status/1",
    banner_url: "https://example.com/article.png",
    published_at: "2026-09-23",
  };

  it("returns the article rows, newest first", async () => {
    mockFetchRows.mockResolvedValue([articleRow]);

    await expect(getArticles()).resolves.toEqual([articleRow]);
    expect(mockFetchRows).toHaveBeenCalledWith("articles?select=*&order=published_at.desc");
  });

  it("logs and throws a friendly message when the request fails", async () => {
    mockFetchRows.mockRejectedValue(new Error("GET articles failed: 500"));

    await expect(getArticles()).rejects.toThrow(
      "There was an issue with fetching the articles, please try again later!",
    );
    expect(console.error).toHaveBeenCalled();
  });
});
