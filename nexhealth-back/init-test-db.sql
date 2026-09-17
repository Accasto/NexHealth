SELECT 'CREATE DATABASE nexhealth_test'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'nexhealth_test')
\gexec

\connect nexhealth_test
\i /docker-entrypoint-initdb.d/01-database.sql
