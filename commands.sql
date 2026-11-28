docker exec -it e68ebf30aae4 psql -U postgres postgres
CREATE TABLE blogs (
    id SERIAL PRIMARY KEY,
    author text,
    url text NOT NULL,
    title text NOT NULL,
    likes integer DEFAULT 0
);

INSERT INTO blogs (author, url, title, likes)
VALUES ('Dan Abramov', 'https://overreacted.io/a-complete-guide-to-useeffect/', 'A Complete Guide to useEffect', 42);

INSERT INTO blogs (author, url, title)
VALUES ('Martin Fowler', 'https://martinfowler.com/articles/microservices.html', 'Microservices');

SELECT * FROM blogs;