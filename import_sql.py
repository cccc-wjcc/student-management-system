import pymysql

# 尝试通过 socket 连接（Mac 上常见）
try:
    conn = pymysql.connect(
        unix_socket='/tmp/mysql.sock',
        user='root',
        password='123456',
        database='fastapi_project0420',
        charset='utf8mb4'
    )
    print('通过 socket 连接成功！')
except Exception as e1:
    print(f'socket 连接失败: {e1}')
    try:
        conn = pymysql.connect(
            host='localhost',
            port=3306,
            user='root',
            password='',
            database='fastapi_project0420',
            charset='utf8mb4'
        )
        print('通过空密码连接成功！')
    except Exception as e2:
        print(f'空密码连接也失败: {e2}')
        print('\n请尝试以下方法：')
        print('1. 确认 MySQL 密码是否正确')
        print('2. 在终端运行: mysql -u root -p')
        print('3. 如果能进入 MySQL，运行: ALTER USER \'root\'@\'localhost\' IDENTIFIED BY \'123456\';')
        exit(1)

# 读取 SQL 文件
with open('fastapi_project0420.sql', 'r', encoding='utf-8') as f:
    sql = f.read()

# 执行 SQL
cursor = conn.cursor()
for statement in sql.split(';'):
    stmt = statement.strip()
    if stmt:
        try:
            cursor.execute(stmt)
        except Exception as e:
            print(f'Warning: {e}')

conn.commit()
cursor.close()
conn.close()
print('SQL 导入成功！')
