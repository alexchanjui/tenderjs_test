BEGIN TRY

BEGIN TRAN;

-- 重新命名欄位，保留既有資料
EXEC sp_rename
  N'dbo.role.is_vendor_admin',
  N'is_super_admin',
  N'COLUMN';

-- 如果舊預設值約束存在，同步重新命名
IF OBJECT_ID(N'dbo.role_is_vendor_admin_df', N'D') IS NOT NULL
BEGIN
    EXEC sp_rename
      N'dbo.role_is_vendor_admin_df',
      N'role_is_super_admin_df',
      N'OBJECT';
END;

-- 改名完成後才解析並執行更新
EXEC sp_executesql N'
    UPDATE r
    SET r.is_super_admin = 1
    FROM dbo.[role] AS r
    INNER JOIN dbo.[node] AS n ON n.id = r.node_id
    WHERE n.code = N''OPS''
      AND r.name = N''superAdmin'';
';

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;

THROW;

END CATCH;