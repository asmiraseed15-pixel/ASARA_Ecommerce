
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./BlogDetails.css";

const API_URL = "http://127.0.0.1:8000/api/blogs/";

function BlogDetails() {
  const { slug } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchBlog = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}${slug}/`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load this article.");
        }

        const data = await response.json();
        setBlog(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBlog();

    return () => controller.abort();
  }, [slug]);

  if (loading) {
    return <div className="blog-detail-status">Loading article...</div>;
  }

  if (error || !blog) {
    return (
      <div className="blog-detail-status">
        <h2>Article unavailable</h2>
        <p>{error || "This article could not be found."}</p>
        <Link to="/blogs">Back to Journal</Link>
      </div>
    );
  }

  const paragraphs = blog.content.split("\n");

  return (
    <main className="blog-detail-page">
      <div className="blog-detail-container">
        <Link to="/blogs" className="blog-detail-back">
          ← Back to Journal
        </Link>

        <header className="blog-detail-header">
          <span>{blog.category_name || "ASARA JOURNAL"}</span>
          <h1>{blog.title}</h1>
          <p>{blog.excerpt}</p>

          <div className="blog-detail-meta">
            <span>{blog.author}</span>
            <span>
              {new Date(blog.published_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
        </header>

        {blog.cover_image && (
          <img
            className="blog-detail-cover"
            src={blog.cover_image}
            alt={blog.title}
          />
        )}

        <article className="blog-detail-content">
          {paragraphs.map((line, index) => {
            const value = line.trim();

            if (!value) return null;

            if (value.startsWith("# ")) {
              return <h2 key={index}>{value.slice(2)}</h2>;
            }

            if (value.startsWith("## ")) {
              return <h3 key={index}>{value.slice(3)}</h3>;
            }

            if (value.startsWith("**") && value.endsWith("**")) {
              return <strong key={index}>{value.slice(2, -2)}</strong>;
            }

            return <p key={index}>{value}</p>;
          })}
        </article>

        <div className="blog-detail-footer">
          <p>Make room for beautiful living.</p>
          <Link to="/blogs">Explore More Stories →</Link>
        </div>
      </div>
    </main>
  );
}

export default BlogDetails;
