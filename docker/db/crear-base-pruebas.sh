#!/bin/sh
# Crea la base que usan las pruebas, separada de la de desarrollo.
# MariaDB lo ejecuta al crear el volumen y preparar.ps1 en cada arranque:
# repetirlo no cambia nada. En GRANT, "\_" evita que "_" actue como comodin.
mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" <<SQL
CREATE DATABASE IF NOT EXISTS encuesta_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON \`encuesta\\_test\`.* TO '$MARIADB_USER'@'%';
SQL
