import React from 'react';

const ArticleList = ({ limit = 3 }) => {
  const recentArticles = [
    { title: "Breaking: New Technology Trends in 2024", time: "2 hours ago", status: "Published" },
    { title: "Market Analysis: Economic Outlook", time: "5 hours ago", status: "Published" },
    { title: "Sports Update: Championship Results", time: "1 hour ago", status: "Draft" },
  ];

  const articles = recentArticles.slice(0, limit);

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <h2 className="text-lg font-semibold mb-4">Recent Articles</h2>
      <ul>
        {articles.map((article, index) => (
          <li key={index} className="flex justify-between items-center py-2 border-b last:border-b-0">
            <div>
              <p className="font-medium">{article.title}</p>
              <p className="text-xs text-gray-500">Published {article.time}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${
              article.status === "Published"
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            }`}>
              {article.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ArticleList;
