<?php
/**
 * Main Template File for JTBF WordPress Theme
 *
 * Package: JTBF
 * Version: 1.0.0
 */

// If used as standard WordPress theme template:
?>
<!DOCTYPE html>
<html <?php language_attributes(); ?> class="scroll-smooth">
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="<?php echo get_template_directory_uri(); ?>/assets/logo.png">
  <?php wp_head(); ?>
</head>
<body <?php body_class('bg-white font-noto text-jtbf-dark antialiased min-h-screen flex flex-col'); ?>>
<?php wp_body_open(); ?>

<?php
// Fallback include for static homepage if no WordPress posts are queried:
if (have_posts()) {
    // You can customize standard loop or page content here
    include get_template_directory() . '/index.html';
} else {
    include get_template_directory() . '/index.html';
}
?>

<?php wp_footer(); ?>
</body>
</html>
