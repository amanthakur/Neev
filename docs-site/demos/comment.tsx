"use client";

import { Comment } from "@amanthakur/neev";
import { useState } from "react";

export default function CommentDemo() {
  const [liked, setLiked] = useState(false);
  const [failed, setFailed] = useState(true);
  return (
    <div className="demo-wide">
      <Comment
        author={{ name: "Meera Joshi" }}
        role="Customer"
        time={<time dateTime="2026-12-15T10:12">2 hours ago</time>}
        actions={[
          { label: liked ? "Liked" : "Like", onClick: () => setLiked((l) => !l), pressed: liked },
          { label: "Reply", onClick: () => {} },
        ]}
        replies={
          <>
            <Comment author={{ name: "Kabir Rao" }} role="Studio" time="1 hour ago" restrictedTo="Only the studio team" actions={[{ label: "Reply", onClick: () => {} }]}>
              Batch 48 is a day late. Can we promise Friday?
            </Comment>
            <Comment
              author={{ name: "Ananya Iyer" }}
              role="Studio"
              time="Just now"
              error={failed ? { message: "Couldn’t send. Check your connection.", actions: [{ label: "Retry", onClick: () => setFailed(false) }, { label: "Delete", onClick: () => {} }] } : undefined}
              actions={[{ label: "Reply", onClick: () => {} }]}
            >
              Yes, and we’ll gift-wrap it for free.
            </Comment>
          </>
        }
      >
        Can the quilt come gift-wrapped? It’s for my sister’s wedding on the 20th.
      </Comment>
    </div>
  );
}
