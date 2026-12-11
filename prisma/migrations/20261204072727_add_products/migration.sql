BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[product] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [product_id_df] DEFAULT newid(),
    [node_id] UNIQUEIDENTIFIER NOT NULL,
    [type] VARCHAR(30) NOT NULL,
    [name] NVARCHAR(100) NOT NULL,
    [category_id] INT,
    [city] NVARCHAR(20),
    [address] NVARCHAR(300),
    [cover_image] NVARCHAR(1000),
    [content] NVARCHAR(max),
    [is_published] BIT NOT NULL CONSTRAINT [product_is_published_df] DEFAULT 0,
    [publish_at] DATETIME2,
    [create_time] DATETIME2 NOT NULL CONSTRAINT [product_create_time_df] DEFAULT CURRENT_TIMESTAMP,
    [update_time] DATETIME2 NOT NULL,
    CONSTRAINT [product_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[product_image] (
    [id] INT NOT NULL IDENTITY(1,1),
    [product_id] UNIQUEIDENTIFIER NOT NULL,
    [image_url] NVARCHAR(1000) NOT NULL,
    [sort_order] INT NOT NULL CONSTRAINT [product_image_sort_order_df] DEFAULT 1,
    CONSTRAINT [product_image_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[product_plan] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [product_plan_id_df] DEFAULT newid(),
    [product_id] UNIQUEIDENTIFIER NOT NULL,
    [name] NVARCHAR(100) NOT NULL,
    [description] NVARCHAR(max),
    [is_active] BIT NOT NULL CONSTRAINT [product_plan_is_active_df] DEFAULT 1,
    [create_time] DATETIME2 NOT NULL CONSTRAINT [product_plan_create_time_df] DEFAULT CURRENT_TIMESTAMP,
    [update_time] DATETIME2 NOT NULL,
    CONSTRAINT [product_plan_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[product_ticket_type] (
    [id] INT NOT NULL IDENTITY(1,1),
    [plan_id] UNIQUEIDENTIFIER NOT NULL,
    [name] NVARCHAR(50) NOT NULL,
    [description] NVARCHAR(300),
    [price] DECIMAL(12,2) NOT NULL,
    [create_time] DATETIME2 NOT NULL CONSTRAINT [product_ticket_type_create_time_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [product_ticket_type_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[product_session] (
    [id] UNIQUEIDENTIFIER NOT NULL CONSTRAINT [product_session_id_df] DEFAULT newid(),
    [plan_id] UNIQUEIDENTIFIER NOT NULL,
    [start_at] DATETIME2 NOT NULL,
    [end_at] DATETIME2 NOT NULL,
    [capacity] INT NOT NULL,
    [create_time] DATETIME2 NOT NULL CONSTRAINT [product_session_create_time_df] DEFAULT CURRENT_TIMESTAMP,
    [update_time] DATETIME2 NOT NULL,
    CONSTRAINT [product_session_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [product_session_plan_id_start_at_end_at_key] UNIQUE NONCLUSTERED ([plan_id],[start_at],[end_at])
);

-- CreateTable
CREATE TABLE [dbo].[product_tag_relation] (
    [product_id] UNIQUEIDENTIFIER NOT NULL,
    [tag_id] INT NOT NULL,
    CONSTRAINT [product_tag_relation_pkey] PRIMARY KEY CLUSTERED ([product_id],[tag_id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_node_id_idx] ON [dbo].[product]([node_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_category_id_idx] ON [dbo].[product]([category_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_city_idx] ON [dbo].[product]([city]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_is_published_publish_at_idx] ON [dbo].[product]([is_published], [publish_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_image_product_id_idx] ON [dbo].[product_image]([product_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_plan_product_id_idx] ON [dbo].[product_plan]([product_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_ticket_type_plan_id_idx] ON [dbo].[product_ticket_type]([plan_id]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_session_plan_id_start_at_idx] ON [dbo].[product_session]([plan_id], [start_at]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [product_tag_relation_tag_id_idx] ON [dbo].[product_tag_relation]([tag_id]);

-- AddForeignKey
ALTER TABLE [dbo].[product] ADD CONSTRAINT [product_node_id_fkey] FOREIGN KEY ([node_id]) REFERENCES [dbo].[node]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product] ADD CONSTRAINT [product_category_id_fkey] FOREIGN KEY ([category_id]) REFERENCES [dbo].[product_category]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_image] ADD CONSTRAINT [product_image_product_id_fkey] FOREIGN KEY ([product_id]) REFERENCES [dbo].[product]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_plan] ADD CONSTRAINT [product_plan_product_id_fkey] FOREIGN KEY ([product_id]) REFERENCES [dbo].[product]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_ticket_type] ADD CONSTRAINT [product_ticket_type_plan_id_fkey] FOREIGN KEY ([plan_id]) REFERENCES [dbo].[product_plan]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_session] ADD CONSTRAINT [product_session_plan_id_fkey] FOREIGN KEY ([plan_id]) REFERENCES [dbo].[product_plan]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_tag_relation] ADD CONSTRAINT [product_tag_relation_product_id_fkey] FOREIGN KEY ([product_id]) REFERENCES [dbo].[product]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[product_tag_relation] ADD CONSTRAINT [product_tag_relation_tag_id_fkey] FOREIGN KEY ([tag_id]) REFERENCES [dbo].[product_tag]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
