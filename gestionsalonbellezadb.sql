-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 10-07-2026 a las 21:35:29
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `gestionsalonbellezadb`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `cliente_id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `email` varchar(100) NOT NULL,
  `direccion` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`cliente_id`, `nombre`, `telefono`, `email`, `direccion`) VALUES
(1, 'María López', '0991112233', 'maria.lopez@gmail.com', 'Av. Quito y Sucre'),
(2, 'Carolina Pérez', '0982223344', 'carolina.perez@gmail.com', 'Cdla. Los Almendro'),
(3, 'Andrea Gómez', '0973334455', 'andrea.gomez@gmail.com', 'Av. Principal 123'),
(4, 'Daniela Torres', '0964445566', 'daniela.torres@gmail.com', 'Barrio Central'),
(5, 'Sofía Mendoza', '0955556677', 'sofia.mendoza@gmail.com', 'Av. 9 de Octubre'),
(6, 'Fernanda Morales', '0998765432', 'fernanda.morales@gmail.com', 'Av. América y Colón');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `especialistas`
--

CREATE TABLE `especialistas` (
  `especialista_id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `area` varchar(100) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `horario` varchar(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `especialistas`
--

INSERT INTO `especialistas` (`especialista_id`, `nombre`, `area`, `telefono`, `horario`) VALUES
(1, 'Laura Sánchez', 'Estilismo y corte', '0997001001', 'Lunes a viernes, 09:00 - 17:00'),
(2, 'Paola Ramírez', 'Manicura y pedicura', '0997001002', 'Martes a sábado, 10:00 - 18:00'),
(3, 'Gabriela Castro', 'Coloración', '0997001003', 'Lunes a sábado, 09:00 - 16:00'),
(4, 'Valeria Ruiz', 'Maquillaje', '0997001004', 'Miércoles a domingo, 10:00 - 19:00'),
(5, 'Camila Herrera', 'Tratamientos capilares', '0997001005', 'Lunes a viernes, 08:00 - 16:00'),
(6, 'Natalia Vega', 'Estilismo', '0995556677', 'Lunes a viernes, 09:00 - 17:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reservas`
--

CREATE TABLE `reservas` (
  `reserva_id` int(11) NOT NULL,
  `cliente_id` int(11) NOT NULL,
  `especialista_id` int(11) NOT NULL,
  `servicio_id` int(11) NOT NULL,
  `fecha` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `reservas`
--

INSERT INTO `reservas` (`reserva_id`, `cliente_id`, `especialista_id`, `servicio_id`, `fecha`) VALUES
(1, 1, 1, 1, '2026-07-13 10:00:00'),
(2, 2, 2, 3, '2026-07-13 11:30:00'),
(3, 3, 3, 2, '2026-07-14 09:00:00'),
(4, 4, 4, 5, '2026-07-14 14:00:00'),
(5, 5, 5, 6, '2026-07-15 10:30:00'),
(7, 1, 1, 1, '2026-07-20 10:00:00');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `servicios`
--

CREATE TABLE `servicios` (
  `servicio_id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `duracion` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `servicios`
--

INSERT INTO `servicios` (`servicio_id`, `nombre`, `categoria`, `precio`, `duracion`) VALUES
(1, 'Corte de cabello', 'Cabello', 12.00, 45),
(2, 'Tinte completo', 'Coloración', 35.00, 120),
(3, 'Manicura clásica', 'Uñas', 10.00, 60),
(4, 'Pedicura', 'Uñas', 15.00, 75),
(5, 'Maquillaje social', 'Maquillaje', 25.00, 90),
(6, 'Tratamiento de hidratación', 'Tratamiento capilar', 20.00, 60),
(7, 'Peinado', 'Cabello', 18.00, 60),
(8, 'Alisado de cabello', 'Cabello', 30.00, 90);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`cliente_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indices de la tabla `especialistas`
--
ALTER TABLE `especialistas`
  ADD PRIMARY KEY (`especialista_id`);

--
-- Indices de la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD PRIMARY KEY (`reserva_id`),
  ADD KEY `fk_reserva_cliente` (`cliente_id`),
  ADD KEY `fk_reserva_especialista` (`especialista_id`),
  ADD KEY `fk_reserva_servicio` (`servicio_id`);

--
-- Indices de la tabla `servicios`
--
ALTER TABLE `servicios`
  ADD PRIMARY KEY (`servicio_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `cliente_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `especialistas`
--
ALTER TABLE `especialistas`
  MODIFY `especialista_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `reservas`
--
ALTER TABLE `reservas`
  MODIFY `reserva_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `servicios`
--
ALTER TABLE `servicios`
  MODIFY `servicio_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `reservas`
--
ALTER TABLE `reservas`
  ADD CONSTRAINT `fk_reserva_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`cliente_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reserva_especialista` FOREIGN KEY (`especialista_id`) REFERENCES `especialistas` (`especialista_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_reserva_servicio` FOREIGN KEY (`servicio_id`) REFERENCES `servicios` (`servicio_id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
