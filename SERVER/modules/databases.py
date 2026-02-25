import psycopg2
from psycopg2.extras import RealDictCursor
import pandas as pd
import os, yaml

# DB 어댑터 클래스
# config.yaml 의 db 정보를 읽어서 커넥트
# 클래스 호출 예시 : db_conn = Databases(profile="db")
class Databases():
    def __init__(self, profile:str="db"):        

        CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
        BASE_DIR = os.path.dirname(CURRENT_DIR)

        config_path = os.path.join(BASE_DIR, "config.yaml")
        
        with open(config_path, "r", encoding="utf-8") as f:
        
        # with open("config.yaml", "r", encoding="utf-8") as f:
            cfg = yaml.safe_load(f)
        
        profile = os.getenv("PROFILE", profile)
        db_config = cfg[profile]
        
        db_name=db_config['db_name']
        host=db_config['host']
        user=db_config['user']
        passwd=db_config['passwd']
        port=db_config['port']

        self.db = psycopg2.connect(
            host=host, 
            dbname=db_name,
            user=user,
            password=passwd,            
            port=port
            )
        self.cursor = self.db.cursor(cursor_factory=RealDictCursor)
    
    def __del__(self):
        # db 연결 수동 종료
        self.cursor.close()
        self.db.close()

    def execute(self,query,args=()):
        # 쿼리 실행 (다중행 조회, psycopg2.realdictrow 리턴)
        try:
            self.cursor.execute(query)
            result = self.cursor.fetchall()
        except psycopg2.Error as e :
            result = ("read DB err", e)
        
        return result
    
    def executeSingleRow(self,query,args=()):
        # 쿼리 실행 (단일행 조회, python dict list 리턴)
        try:
            self.cursor.execute(query)
            result = self.cursor.fetchone()
        except psycopg2.Error as e :
            result = ("read DB err", e)
        
        return result
    
    def searchToDF(self,query,args=()):    
        # 쿼리 실행 (다중행 조회, dataframe 리턴)    
        try:
            self.cursor.execute(query)
            data = self.cursor.fetchall()
            cols = []
            for elt in self.cursor.description :
                cols.append(elt[0])
            result = pd.DataFrame(data=data, columns=cols)
        except Exception as e :
            result = ("read DB err", e)
        
        return result


    def execDMLQuery(self,query,args=()):
        # DML 쿼리 실행 (insert / update / delete)
        self.cursor.execute(query, args)
        self.db.commit()                

    def commit(self):
        # 수동 커밋
        self.cursor.commit()


