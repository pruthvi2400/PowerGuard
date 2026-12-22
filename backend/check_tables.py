import sqlite3
conn = sqlite3.connect('powerguard_dev.db')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
tables = [row[0] for row in cursor.fetchall()]
print(f'Total tables: {len(tables)}')
print(f'electricity_connections present: {"electricity_connections" in tables}')
if 'electricity_connections' in tables:
    cursor.execute('PRAGMA table_info(electricity_connections)')
    for row in cursor.fetchall():
        print(row)
else:
    print('electricity_connections table MISSING!')
conn.close()
