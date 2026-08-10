interface Post {
    userId: number;
    id: number;
    title: string;
    body: string;
}

const POSTS_API_URL = "https://jsonplaceholder.typicode.com/posts";
const POSTS_PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 300;

const postsContainerElement = document.querySelector<HTMLElement>(".posts-page__content");
const actionsContainerElement = document.querySelector<HTMLElement>(".posts-page__actions");
const searchInputElement = document.querySelector<HTMLInputElement>(".posts-page__search-input");

if (!postsContainerElement) {
    throw new Error("Posts container not found.");
}

if (!actionsContainerElement) {
    throw new Error("Posts actions container not found.");
}

if (!searchInputElement) {
    throw new Error("Posts search input not found.");
}

const postsContainer = postsContainerElement;
const actionsContainer = actionsContainerElement;
const searchInput = searchInputElement;

let currentPage = 1;
let hasMorePosts = true;
let isLoadingMore = false;
let searchDebounceTimer: number | null = null;

function renderLoading(container: HTMLElement): void {
    container.innerHTML = "";

    const loadingText = document.createElement("p");
    loadingText.className = "posts-page__loading-text";
    loadingText.textContent = "Loading posts...";

    container.appendChild(loadingText);
}

function renderError(container: HTMLElement): void {
    const errorState = document.createElement("div");
    errorState.className = "posts-page__error-state";

    const errorCard = document.createElement("div");
    errorCard.className = "posts-page__error-card";
    errorCard.setAttribute("role", "alert");

    const errorTitle = document.createElement("p");
    errorTitle.className = "posts-page__error-title";
    errorTitle.textContent = "Something went wrong";

    const errorMessage = document.createElement("p");
    errorMessage.className = "posts-page__error-message";
    errorMessage.textContent = "Failed to fetch posts. Please try again.";

    errorCard.append(errorTitle, errorMessage);

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "posts-page__retry-button";
    retryButton.textContent = "Retry";
    retryButton.addEventListener("click", () => {
        const searchTerm = searchInput.value.trim();

        if (searchTerm.length > 0) {
            void searchPosts(searchTerm);
            return;
        }

        void loadInitialPosts();
    });

    container.innerHTML = "";
    errorState.append(errorCard, retryButton);
    container.appendChild(errorState);
}

function renderPosts(container: HTMLElement, posts: Post[], shouldAppend: boolean): void {
    if (!shouldAppend) {
        container.innerHTML = "";
    }

    for (const post of posts) {
        const postArticle = document.createElement("article");
        postArticle.className = "posts-page__post-card";

        const postTitle = document.createElement("h2");
        postTitle.className = "posts-page__post-title";
        postTitle.textContent = post.title;

        const postBody = document.createElement("p");
        postBody.className = "posts-page__post-body";
        postBody.textContent = post.body;

        postArticle.append(postTitle, postBody);
        container.appendChild(postArticle);
    }
}

function renderNoSearchResults(container: HTMLElement, searchTerm: string): void {
    const emptyState = document.createElement("p");
    emptyState.className = "posts-page__empty-state";
    emptyState.textContent = `No posts found for "${searchTerm}".`;

    container.innerHTML = "";
    container.appendChild(emptyState);
}

async function fetchPosts(page: number, limit: number): Promise<Post[]> {
    const response = await fetch(`${POSTS_API_URL}?_page=${page}&_limit=${limit}`);

    if (!response.ok) {
        throw new Error("Network response was not successful.");
    }

    const posts: Post[] = await response.json();
    return posts;
}

async function fetchAllPosts(): Promise<Post[]> {
    const response = await fetch(POSTS_API_URL);

    if (!response.ok) {
        throw new Error("Network response was not successful.");
    }

    const posts: Post[] = await response.json();
    return posts;
}

function filterPostsByTerm(posts: Post[], searchTerm: string): Post[] {
    const normalizedSearchTerm = searchTerm.toLowerCase();

    return posts.filter((post) => {
        const titleMatches = post.title.toLowerCase().includes(normalizedSearchTerm);
        const bodyMatches = post.body.toLowerCase().includes(normalizedSearchTerm);
        return titleMatches || bodyMatches;
    });
}

function isSearchActive(): boolean {
    return searchInput.value.trim().length > 0;
}

function createLoadMoreButton(loading = false): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "posts-page__load-more-button";
    button.textContent = loading ? "Loading..." : "Load more";
    button.disabled = loading;
    button.addEventListener("click", () => {
        loadMorePosts();
    });
    return button;
}

function renderLoadMoreButton(): void {
    actionsContainer.innerHTML = "";

    if (!hasMorePosts || isSearchActive()) {
        return;
    }

    actionsContainer.appendChild(createLoadMoreButton());
}

function showLoadMoreError(): void {
    const errorText = document.createElement("p");
    errorText.className = "posts-page__actions-error";
    errorText.textContent = "Could not load more posts. Please try again.";

    actionsContainer.appendChild(errorText);
}

async function loadInitialPosts(): Promise<void> {
    currentPage = 1;
    hasMorePosts = true;
    isLoadingMore = false;
    actionsContainer.innerHTML = "";
    renderLoading(postsContainer);

    try {
        const posts = await fetchPosts(currentPage, POSTS_PER_PAGE);
        renderPosts(postsContainer, posts, false);
        hasMorePosts = posts.length === POSTS_PER_PAGE;
        currentPage = 2;
        renderLoadMoreButton();
    } catch (error) {
        renderError(postsContainer);
        actionsContainer.innerHTML = "";
        console.error(error);
    }
}

async function loadMorePosts(): Promise<void> {
    if (!hasMorePosts || isLoadingMore || isSearchActive()) {
        return;
    }

    isLoadingMore = true;
    actionsContainer.innerHTML = "";
    actionsContainer.appendChild(createLoadMoreButton(true));

    try {
        const posts = await fetchPosts(currentPage, POSTS_PER_PAGE);
        renderPosts(postsContainer, posts, true);
        hasMorePosts = posts.length === POSTS_PER_PAGE;

        if (hasMorePosts) {
            currentPage += 1;
        }
    } catch (error) {
        renderLoadMoreButton();
        showLoadMoreError();
        console.error(error);
        isLoadingMore = false;
        return;
    }

    isLoadingMore = false;
    renderLoadMoreButton();
}

async function searchPosts(searchTerm: string): Promise<void> {
    actionsContainer.innerHTML = "";
    hasMorePosts = false;
    renderLoading(postsContainer);

    try {
        const posts = await fetchAllPosts();
        const filteredPosts = filterPostsByTerm(posts, searchTerm);

        if (filteredPosts.length === 0) {
            renderNoSearchResults(postsContainer, searchTerm);
            return;
        }

        renderPosts(postsContainer, filteredPosts, false);
    } catch (error) {
        renderError(postsContainer);
        console.error(error);
    }
}

searchInput.addEventListener("input", () => {
    if (searchDebounceTimer !== null) {
        window.clearTimeout(searchDebounceTimer);
    }

    searchDebounceTimer = window.setTimeout(() => {
        const searchTerm = searchInput.value.trim();

        if (searchTerm.length === 0) {
            loadInitialPosts();
            return;
        }

        searchPosts(searchTerm);
    }, SEARCH_DEBOUNCE_MS);
});

loadInitialPosts();