def create_app():
    from flask import Flask

    app = Flask(
        __name__,
        template_folder="../templates",
        static_folder="../static",
    )

    from .routes import main_bp

    app.register_blueprint(main_bp)
    return app
