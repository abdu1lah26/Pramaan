INSERT INTO artisans (id, name, group_name)
VALUES ('11111111-1111-1111-1111-111111111111', 'Demo Weaver', 'Demo Weavers Group')
ON CONFLICT (id) DO NOTHING;