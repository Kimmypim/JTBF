<?php
/**
 * Theme Name: JTBF (日タイ・ビジネスフォーラム)
 * Description: Official WordPress theme functions and definitions for JTBF
 * Version: 1.0.0
 * Author: JTBF Development Team
 */

if (!defined('ABSPATH')) {
    exit; // Exit if accessed directly
}

function jtbf_theme_scripts() {
    // 1. Google Fonts
    wp_enqueue_style(
        'jtbf-google-fonts',
        'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&family=Noto+Serif+JP:wght@400;600;700&family=Shippori+Mincho:wght@700;800&family=Zen+Old+Mincho:wght@400;700;900&display=swap',
        array(),
        null
    );

    // 2. Main Stylesheet (style.css)
    wp_enqueue_style('jtbf-style', get_stylesheet_uri(), array(), '1.0.0');

    // 3. Shared App JS
    if (file_exists(get_template_directory() . '/js/app.js')) {
        wp_enqueue_script('jtbf-app', get_template_directory_uri() . '/js/app.js', array(), '1.0.0', true);
    }
}
add_action('wp_enqueue_scripts', 'jtbf_theme_scripts');

function jtbf_theme_setup() {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'gallery', 'caption'));
}
add_action('after_setup_theme', 'jtbf_theme_setup');
