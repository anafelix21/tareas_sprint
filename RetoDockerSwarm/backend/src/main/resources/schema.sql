IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='parcelas' AND xtype='U')
BEGIN
    CREATE TABLE parcelas (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        cultivo VARCHAR(100) NOT NULL,
        estado VARCHAR(50) NOT NULL
    )
END;
