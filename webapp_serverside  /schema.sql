CREATE DATABASE IF NOT EXISTS zoo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE zoo;

CREATE TABLE IF NOT EXISTS `ZONE` (
  id_zone INT AUTO_INCREMENT PRIMARY KEY,
  name_zone VARCHAR(100) NOT NULL,
  description_zone TEXT,
  theme_zone VARCHAR(100),
  place_zone VARCHAR(100),
  height_zone DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS `FOOD` (
  id_food INT AUTO_INCREMENT PRIMARY KEY,
  name_food VARCHAR(100) NOT NULL,
  description_food TEXT,
  price_food DECIMAL(10,2),
  quantity_food INT,
  weight_food DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS `USER` (
  id_user INT AUTO_INCREMENT PRIMARY KEY,
  function_user VARCHAR(100),
  name_user VARCHAR(100) NOT NULL,
  gender_user VARCHAR(20),
  email_user VARCHAR(150) NOT NULL UNIQUE,
  password_user VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS `ANIMAL` (
  id_animal INT AUTO_INCREMENT PRIMARY KEY,
  species_animal VARCHAR(100) NOT NULL,
  gender_animal VARCHAR(20),
  habitat_animal VARCHAR(100),
  description_animal TEXT,
  length_animal DECIMAL(10,2),
  height_animal DECIMAL(10,2),
  weight_animal DECIMAL(10,2),
  id_zone INT NOT NULL,
  CONSTRAINT fk_animal_zone FOREIGN KEY (id_zone) REFERENCES `ZONE`(id_zone) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS `TICKET` (
  id_ticket INT AUTO_INCREMENT PRIMARY KEY,
  payement_date DATETIME NOT NULL,
  visit_date DATE NULL,
  quantity_ticket INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  payement_method VARCHAR(50),
  ticket_type VARCHAR(50),
  id_user INT NOT NULL,
  CONSTRAINT fk_ticket_user FOREIGN KEY (id_user) REFERENCES `USER`(id_user) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS `EAT` (
  id_animal INT NOT NULL,
  id_food INT NOT NULL,
  PRIMARY KEY (id_animal, id_food),
  CONSTRAINT fk_eat_animal FOREIGN KEY (id_animal) REFERENCES `ANIMAL`(id_animal) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_eat_food FOREIGN KEY (id_food) REFERENCES `FOOD`(id_food) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS `INTERACT` (
  id_animal INT NOT NULL,
  id_user INT NOT NULL,
  PRIMARY KEY (id_animal, id_user),
  CONSTRAINT fk_interact_animal FOREIGN KEY (id_animal) REFERENCES `ANIMAL`(id_animal) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_interact_user FOREIGN KEY (id_user) REFERENCES `USER`(id_user) ON DELETE CASCADE ON UPDATE CASCADE
);
