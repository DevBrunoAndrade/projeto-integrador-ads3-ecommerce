"""Erros de regra de negocio. Os services lancam; o main.py converte em resposta HTTP."""


class RegraNegocioError(Exception):
    def __init__(self, mensagem: str, status_code: int = 400):
        super().__init__(mensagem)
        self.mensagem = mensagem
        self.status_code = status_code


class NaoEncontradoError(RegraNegocioError):
    def __init__(self, mensagem: str):
        super().__init__(mensagem, status_code=404)
