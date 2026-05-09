"""
数据库初始化脚本
运行：python scripts/init_db.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from database import engine
from models.table import Base


def init_database():
    """创建所有表"""
    print("正在创建数据库表...")
    Base.metadata.create_all(bind=engine)
    print("所有表创建完成！")


if __name__ == "__main__":
    init_database()
