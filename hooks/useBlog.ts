"use client";

import { useEffect, useState } from "react";
import { loadFirebase } from "@/lib/loadFirebase";
import { type BlogPost } from "@/data/blogData";

export type { BlogPost };

export function useBlog(): { posts: BlogPost[]; loading: boolean } {
  // Start empty (not with the built-in sample posts) so the real, published
  // blogs are the only thing a visitor ever sees — no dummy flash.
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    loadFirebase()
      .then(({ db, firestore: { collection, getDocs } }) => getDocs(collection(db, "blog")))
      .then((snapshot) => {
        if (cancelled || snapshot.empty) return;

        const published = snapshot.docs.filter((doc) => doc.data().published !== false);

        const fetched = published.map((doc, idx) => {
          const data = doc.data() as Record<string, unknown>;
          return {
            id: idx + 1,
            title: (data.title as string) ?? "",
            excerpt: (data.excerpt as string) ?? "",
            category: (data.category as string) ?? "",
            author: (data.author as string) ?? "",
            authorRole: (data.authorRole as string) ?? "",
            authorImage: (data.authorImage as string) ?? "",
            date: (data.publishedDate as string) ?? "",
            readTime: (data.readTime as string) ?? "",
            image: (data.coverImageUrl as string) ?? "",
            featured: (data.featured as boolean) ?? false,
            tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
            content: (data.content as string) ?? "",
          } as BlogPost;
        });

        if (fetched.length > 0) setPosts(fetched);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { posts, loading };
}
