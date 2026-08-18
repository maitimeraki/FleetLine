-- Enable RLS on all tables
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;

-- Policy: workspaces visible to members only
CREATE POLICY workspaces_select_policy ON workspaces
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = workspaces.id
      AND memberships.user_id = auth.uid()
    )
  );

-- Policy: memberships visible to workspace members
CREATE POLICY memberships_select_policy ON memberships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships m
      WHERE m.workspace_id = memberships.workspace_id
      AND m.user_id = auth.uid()
    )
  );

-- Policy: capabilities visible to workspace members
CREATE POLICY capabilities_select_policy ON capabilities
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = capabilities.workspace_id
      AND memberships.user_id = auth.uid()
    )
  );

-- Policy: capabilities insert/update by admins only
CREATE POLICY capabilities_write_policy ON capabilities
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = capabilities.workspace_id
      AND memberships.user_id = auth.uid()
      AND memberships.role = 'admin'
    )
  );

CREATE POLICY capabilities_update_policy ON capabilities
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = capabilities.workspace_id
      AND memberships.user_id = auth.uid()
      AND memberships.role = 'admin'
    )
  );

-- Policy: runs visible to workspace members
CREATE POLICY runs_select_policy ON runs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = runs.workspace_id
      AND memberships.user_id = auth.uid()
    )
  );

-- Policy: runs updated by service role only (worker)
CREATE POLICY runs_update_policy ON runs
  FOR UPDATE
  USING (auth.role() = 'service_role');

-- Policy: approvals visible to workspace members
CREATE POLICY approvals_select_policy ON approvals
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = approvals.workspace_id
      AND memberships.user_id = auth.uid()
    )
  );

-- Policy: approvals updated by admins only
CREATE POLICY approvals_update_policy ON approvals
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = approvals.workspace_id
      AND memberships.user_id = auth.uid()
      AND memberships.role = 'admin'
    )
  );

-- Policy: audit_events visible to workspace members (read-only)
CREATE POLICY audit_events_select_policy ON audit_events
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM memberships
      WHERE memberships.workspace_id = audit_events.workspace_id
      AND memberships.user_id = auth.uid()
    )
  );

-- Policy: audit_events insert by service role only
CREATE POLICY audit_events_insert_policy ON audit_events
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');
